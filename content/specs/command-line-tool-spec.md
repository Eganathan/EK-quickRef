---
title: "Command Line Tool Spec"
description: "What a command line tool or script must meet, and how to prove it: exit codes, output, help, safety and install."
date: 2026-12-25
weight: 17
spec_version: "0.1"
spec_status: "draft"
tags: ["cli", "bash", "scripts", "tools", "spec"]
categories: ["specs"]
---

A guide to what a **command line tool or script** must meet, and how to prove each point, in any language. It covers how it is called, what it prints, what it must not do and how it is installed. It leaves out full-screen terminal interfaces and long-running services.

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`N-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| NP1 | **Scripts are users** | Exit codes and streams are as much the interface as the words | A script cannot read your mind |
| NP2 | **Safe to try** | Nothing is destroyed by a first guess | People try before they read |
| NP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Language** | What the project already uses | Shell for gluing commands; a language with tests beyond about 100 lines |
| **Options** | Long names, short ones for the common few | Subcommands, when there are several jobs |
| **Machine output** | A `--json` option when others build on it | Plain lines, one record each |

## 3. The rules

**How it is called**

- **N-1.** It MUST exit 0 on success and non-zero on failure. *Prove:* `echo $?` after each.
- **N-2.** Results MUST go to standard output, and errors and progress to standard error. *Prove:* redirect one and read the other.
- **N-3.** `--help` MUST show usage, the options and an example. *Prove:* run it.
- **N-4.** Options SHOULD follow the usual conventions, with `--` ending the options. *Prove:* a file whose name starts with a hyphen.

**Output**

- **N-5.** Colour MUST be off when `NO_COLOR` is set and SHOULD be off when output is not a terminal. *Prove:* run with `NO_COLOR=1` and through a pipe.

**Safety**

- **N-6.** Anything destructive MUST ask first or need an explicit option, and SHOULD offer a dry run. *Prove:* run it without the option.
- **N-7.** Secrets MUST NOT be taken as plain arguments, which other processes can see; use a variable, a file or standard input. *Prove:* read the help.
- **N-8.** It MUST work from any folder and with paths that contain spaces. *Prove:* run it that way.

**Delivery**

- **N-9.** Tests MUST run the command the way a user does. *Prove:* the test command and its result.
- **N-10.** Installing from a clean environment MUST work. *Prove:* a fresh shell, container or virtual environment.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 How it is called: N-1 to N-4 are met, each with its proof shown
- [ ] C-02 Output: N-5 is met, with its proof shown
- [ ] C-03 Safety: N-6 to N-8 are met, each with its proof shown
- [ ] C-04 Delivery: N-9 to N-10 are met, each with its proof shown

## 5. The skeleton: your own project

```text
TOOL: <name>        Install:        Run:
Commands and options:
Exit codes:        Output streams:
Destructive actions and their guard:
Tests:        Tried from: <clean environment>
```

## 7. Appendix B: plain meanings

- **Exit code:** the number a program returns; 0 means success
- **Standard error:** the stream for messages, separate from results
- **Dry run:** showing what would happen without doing it

## 9. References

- POSIX utility conventions. https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap12.html
- Command Line Interface Guidelines. https://clig.dev
- NO_COLOR. https://no-color.org/

**Not covered yet:** Windows shell conventions, shell completion and configuration files.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
