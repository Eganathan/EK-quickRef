---
title: "Blood"
date: 2026-12-12T00:00:00Z
draft: true
description: "Blood is a new memory-safe systems language. Its compiler and language docs are not published yet: this page holds what is public today (five command-line tools written in Blood) and lists what to write when the language docs land."
categories: ["programming"]
tags: ["blood", "programming", "systems", "memory-safety", "cli"]
---

> **Draft, not published.** Written on 2026-12-12 from what blood-lang.org publishes. The language itself (its syntax, types and compiler) is **not documented anywhere yet**, so this page does not describe it. Nothing below was run by us. See "To write when the docs land" at the end.

## Overview

Blood is a systems programming language. According to its site, [blood-lang.org](https://blood-lang.org/), it is memory-safe with **zero `unsafe`**, has **refinement types** and **typed effects**, has **no garbage collector**, and rechecks a one-file edit in milliseconds: the compiler keeps a program in a typed store with one definition for each hash, so an edit is rechecked in 32 ms instead of rebuilding everything. These are the project's own claims.

**Status on 2026-12-12:** the site says the Blood compiler and the language docs "land next week". Until then the only public software is five command-line tools written in Blood, released on 2026-12-11.

## The Five Tools

Each is a drop-in replacement for a well-known Unix tool, written end to end in safe Blood with no C. Versions are those on the site on 2026-12-12.

| Tool | Version | Replaces | What it is |
|---|---|---|---|
| `bgrep` | 0.1.7 | `ripgrep` | Searches file contents |
| `bfd` | 0.1.2 | `fd` | Finds files, in parallel |
| `bdu` | 0.1.1 | `du`, `dust`, `ncdu` | Disk usage analyser, with an interactive screen and script modes |
| `bjq` | 0.1.1 | `jq` | Streaming JSON query tool |
| `bawk` | 0.1.1 | `awk` (POSIX) | Text processing |

Platforms: macOS on Apple silicon, Linux x86_64 and arm64 (glibc 2.34 or newer), and Windows x86_64. Not yet: Intel macOS, and musl or Alpine Linux.

## Installation

### The tools
```bash
# Homebrew (a tap named anomalyco/tap)
brew install anomalyco/tap/bgrep anomalyco/tap/bfd anomalyco/tap/bdu anomalyco/tap/bjq anomalyco/tap/bawk

# Or the site's installer for one tool (it says each installer is checked against a SHA-256 hash)
curl -fsSL https://blood-lang.org/install-bfd.sh | sh
```

```powershell
# Windows (PowerShell)
irm https://blood-lang.org/install-bfd.ps1 | iex
```

Read an installer script before you run it: piping a downloaded script into a shell runs whatever it contains. Each tool's release has a checksum list, for example `https://blood-lang.org/releases/bfd/v0.1.2/SHA256SUMS.txt`, and `brew upgrade` or re-running the installer updates a tool.

### The compiler
Not published yet.

## Using the Tools

These examples are copied from the tools' own pages. We have not run them.

```bash
# bfd: find files (flags follow fd)
bfd -H -I '' . | LC_ALL=C sort | shasum -a 256     # list everything, hidden and ignored files included
bfd -e jpg                                          # by extension
bfd -t l                                            # only symlinks

# bgrep: search (flags follow ripgrep)
bgrep --sort path 'fn [a-z_]+\(' .
bgrep -z 'pattern' logs.gz                          # search inside .gz and .zst files

# bdu: disk usage
bdu --json . | jq .total_bytes
bdu --no-tui .

# bjq: JSON queries (syntax follows jq)
bjq -c 'select(.status >= 400) | {id: .user.id, path, ms}' access.ndjson

# bawk: awk
bawk -F, '{ s += $3 } END { print s }' data.csv
```

## Features and Limits

| Tool | Supports | Does not support (yet) |
|---|---|---|
| `bgrep` | `-z` for `.gz` and `.zst`, Unicode 16.0, UTF-8, UTF-16, Latin-1 and ASCII, `-P` regex (without recursion, conditionals and verbs) | `.bz2`, `.xz`, `.lz4`; legacy CJK code pages; `--pre`, `--generate`, `--debug` and `--trace` |
| `bfd` | all nine `-t` types, `-e`, `-d`, `.fdignore`, `.ignore`, `.gitignore`, `--tracked`, `-S`, `--changed-within`, `--changed-before`, `-x`, `-X`, `-p`, `-F`, `-g`, `-0`, `-a` | the `-o` owner filter; case folding beyond ASCII; `-x` runs commands one at a time; `-c` highlights matches rather than using `LS_COLORS`; paths deeper than 256 levels |
| `bdu` | an interactive screen and `--top`, `--json`, `--by-ext`, `--flat`, `--tree`, `-d`, `--min-bytes`, `-a`, `-x`, hard-link accounting that matches `du` to the byte, `ncdu` v1 `-o` and `-f` | not stated on its page |
| `bjq` | `as`, `reduce`, `foreach`, `def`, update operators, `del`, `walk`, the `@` formatters, regex functions, `group_by`, `sort_by`, `unique_by` | `paths`, `getpath`, `setpath`, `input`, `inputs`, `env`, `label`, `builtins`; `--stream`, `--seq`, `--tab`, `--indent`, `-a`, `-C`; queries nest to 64 levels |
| `bawk` | the full POSIX awk grammar, `-F`, `-v`, `-f`, `--posix`, `-safe`, associative arrays, `getline`, `printf` | `--csv` and GNU extensions (`RT`, `PROCINFO`, `asort`, `gensub`, `FPAT`, `BEGINFILE`); it is single-threaded; `-safe` does not sandbox reads |

### Speed claims
These numbers are the project's own, from its pages. We have not repeated them, and a benchmark depends on the machine and the files.

| Tool | Claim |
|---|---|
| `bgrep` | 1.15 to 1.99 times faster than `ripgrep` on repositories; 3.26 times faster on `-z` |
| `bfd` | 1.55 to 2.40 times faster than `fd` 10.5.2 on 373,809 files, in under a third of the memory |
| `bdu` | 7.16 times faster than GNU `du` and 2.50 times faster than `dust` on 373,787 files |
| `bjq` | 13 to 30 times faster than `jq` 1.8.2 on newline-delimited JSON |
| `bawk` | fastest on 18 of 18 checked workloads against `mawk` and `gawk` |

To check one yourself, each tool's page gives a command that compares the checksum of its output with the original tool's, and a `hyperfine` timing line.

## To write when the docs land

The Go page is the model. Fill these in from the language documentation, and run every example with the real compiler (the way the Rust page is checked), saying which Blood version was used:

- Installation of the compiler, and the project and build commands
- Basic syntax and "hello world"
- Data types, variables and constants
- Functions, closures and control flow
- Structs, enums and pattern matching, if the language has them
- **Refinement types**: what they are and how to write one
- **Typed effects**: what an effect is and how functions declare them
- **Memory without a garbage collector**: ownership and borrowing rules in Blood
- **The typed store**: what "one definition per hash" means for how you work
- Error handling
- Concurrency
- The standard library (the tools mention `std.text`)
- Testing
- Best practices, performance tips, build and deployment
- A Quick Reference of the most-used syntax

## See Also

- [Blood](https://blood-lang.org/) - The language and its tools
- [llms.txt](https://blood-lang.org/llms.txt) - An index of the public pages, written for agents
- [Changelog](https://blood-lang.org/changelog.md) - Release notes and checksums for each tool
- [bgrep](https://blood-lang.org/bgrep), [bfd](https://blood-lang.org/bfd), [bdu](https://blood-lang.org/bdu), [bjq](https://blood-lang.org/bjq), [bawk](https://blood-lang.org/bawk) - The five tools
