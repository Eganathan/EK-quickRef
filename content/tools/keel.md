---
title: "Keel"
date: 2026-12-06T00:00:00Z
draft: false
description: "Command-line cheatsheet for Keel, a local project workspace (todos, changelog, docs, saved scripts) that people and AI coding agents share."
categories: ["tools"]
tags: ["keel", "cli", "ai-agents", "mcp", "claude-code", "workflow", "telegram"]
---

## Overview

Keel keeps a project's working state in a hidden `.keel/` folder: todos, root cause analyses, releases, a changelog and a docs index. Each item is one JSON file, so Git shows what changed. People use the `keel` command; AI agents use the same commands or an MCP server. Moves between states follow workflows that refuse a move that breaks a rule and say which rule.

Keel is alpha (see `keel --version`). Every command takes `--json` for machine-readable output and `-w PATH` to name a workspace; otherwise it finds `.keel/` from the current folder upward.

## Installation

```bash
# uv (recommended). --prerelease allow is needed while Keel is an alpha.
uv tool install --prerelease allow "keelhq[mcp]"

# pip
pip install --pre "keelhq[mcp]"

# update later
uv tool install --prerelease allow --force "keelhq[mcp]"

# try without installing
uvx --prerelease allow --from "keelhq[mcp]" keel --version
```

## Set up a project

```bash
cd your-project
keel init --preset tracker          # todos, RCAs, releases, changelog, projects, docs
keel init --preset command-center   # also Now (work by stage) and a changelog with statuses
keel setup                          # what is left to set up, and how agents treat it
keel setup --guided                 # the questions that are yours (Telegram, permission rules), once, at a terminal
keel permissions                    # the permission rules Keel's features need, and where each stands (add: allow them)
keel docs                           # missing and stale docs, with the prompt to refresh them
keel init-agent --write all         # AGENTS.md block and skills for agents (--write hooks | mcp as well)
keel doctor                         # check the workspace files; --fix repairs safely, --undo reverts
```

## Read

```bash
keel context                        # what the workspace holds
keel collections                    # the collections
keel schema todos                   # fields, states, allowed moves, an add example
keel briefing                       # what is in flight (--project P, --all, --budget TOKENS)
keel list todos --state open        # one state, a list (open,in-progress) or !done
keel list todos --project app --fields title,state --format tsv
keel list todos --where priority=P0 --count
keel list todos --group-by state --count
keel show todos fix-login           # one item
keel search "login"                 # across every collection
keel history                        # who changed what, and when
```

## Write

```bash
keel add todos fix-login --title "Fix login" --description "Fails on empty name" \
     --field project=app --field priority=P1
keel update todos fix-login --field priority=P0     # only what you give changes
keel move todos fix-login in-progress               # a refused move names the rule
keel move todos fix-login testing --through         # walk the allowed moves one by one
keel note todos fix-login "tried X, next try Y"     # a dated note for the next session
keel start todos fix-login --branch fix/login       # claim it, move it into work
keel done todos fix-login                           # changelog row, final state, release the claim
keel claim todos fix-login                          # keep two sessions off the same item
keel release todos fix-login
keel batch ops.jsonl                                # many operations, all or nothing
```

## Testing to live

```bash
keel confirm                        # lists changelog rows waiting in testing
keel confirm "search list"          # a keyword confirms matching rows and moves their todos to done
keel confirm --version 9.1          # a version's rows, and its release goes live
keel confirm --all --dry-run        # say what would change, change nothing
```

## Actions (saved scripts you approve)

An action is a Markdown file plus a script in `.keel/actions/`. It does nothing until a person approves the exact files, and changing either file switches it off.

```bash
keel actions new tidy                 # a small action that already passes check
keel actions list                     # each action and where it stands
keel actions show tidy                # what an approval would cover
keel actions approve tidy             # at a terminal: you read it, then type the id
keel actions check tidy               # files and syntax, and its own tests once approved
keel actions run tidy --arg name=x    # or: keel run tidy
keel actions revoke tidy              # switch it off
keel actions remove tidy              # delete its files, approval and count
keel actions sync                     # write a slash command for each approved action
```

An approved action that does not listen to events becomes a Claude Code slash command, `/tidy`. An action can also listen: `on: before_move`, `match: collection=todos, to=in-progress`, `mode: block`.

## Telegram for Claude Code (set up once, every project)

When Claude Code stops, needs you or fails, a message arrives on your phone, and a reply continues the same session. The setup lives on your machine, so every project, new ones too, uses it. Use a bot of its own (make one with @BotFather): a bot's messages can be read by one program at a time.

```bash
keel extensions add telegram          # asks for the bot token (hidden), waits for your first message, sends a test, installs hooks
keel extensions status                # what is connected, what happens after a stop, whether you count as away
keel extensions set telegram --detail full --listen-minutes 30   # ping with Claude's reply; how long a stop waits for you
keel extensions set telegram --listen-when always                # test at your desk: waits after every stop, for one hour only
keel extensions set telegram --permissions on                    # Allow / Deny buttons for permission prompts while you are away
keel extensions set telegram --midturn off --progress off        # messages while Claude works (default on) and the progress message (default on)
keel extensions set telegram --awake-minutes 10                  # hold the Mac awake while a reply is awaited (macOS; 0 = never)
keel extensions link telegram         # a topic per project: prints a one-time code, you send /link CODE in a group with Topics on
keel extensions unlink telegram       # back to one private chat
keel extensions off telegram --here   # mute this project (on --here undoes it)
keel extensions pause                 # stop everything on this machine (resume undoes it)
keel extensions disable-others telegram   # optional: switch off another tool's Telegram hooks (backup kept)
keel extensions remove telegram       # take the hooks out and forget the setup
```

By default it waits for your reply only while you are away from the keyboard, stops the moment you are back, and does not wait while background work runs. Pressing Esc always ends it.

From the phone, Keel takes only what is meant for it: a reply to one of its messages, `@project text`, one of its commands, or a plain message while a session waits or just pinged. Your message gets 👀 when it arrives and 👌 when it reaches Claude, and the chat shows "typing" while Claude works.

| You send | What happens |
|---|---|
| a reply to a ping | goes to that project's session as its next instruction |
| `@hub do the docs` | goes to the project `hub` |
| a message in a project's topic | goes to that project, no @name (after `keel extensions link telegram`) |
| `/stop` | halts the project that is working, at its next step |
| `/status`, `/todos`, `/help`, `/keep`, `/projects` | answered by Keel at once, without waking Claude |
| `/name args` | runs the project's approved action `name`, or its `.claude/commands/name.md` |

## Finding the right tool

```bash
keel registry add https://tools.eknath.dev/index.json   # a list of tools published elsewhere; fetched once, on purpose
keel registry list                    # what is remembered and when it was fetched (refresh, remove)
```

An agent calls `find_tool` with the task in plain words ("confirm that work is live") and gets the three to five best Keel tools and saved actions, plus the registry's tools as suggestions. It searches only what the server offers and never goes online.

## When something looks wrong

```bash
keel log                              # what Keel recorded (--level warn | error, --last N, --path, --clear)
keel doctor --deep                    # file checks plus probes of every read tool
keel secrets                          # every secret the workspace refers to, set or not (never the value)
keel upgrade --dry-run                # after upgrading Keel: what would change (then run keel upgrade)
keel feedback search "words"          # look for a similar issue first
keel feedback add --title T --body B  # report a problem or idea; shows what would be sent, sends only with --submit
keel ui                               # the local web page
```

## Quick Reference

| Task | Command |
|---|---|
| New workspace | `keel init --preset tracker` |
| What is in flight | `keel briefing` |
| List open work | `keel list todos --state open` |
| Add an item | `keel add todos id --title T --description D` |
| Move it | `keel move todos id testing` |
| Record a note | `keel note todos id "text"` |
| Finish work | `keel done todos id` |
| Confirm testing work | `keel confirm "keyword"` |
| Run a saved script | `keel run id` |
| Check health | `keel doctor` |
| One-sitting setup | `keel setup --guided` |
| Phone pings and replies | `keel extensions add telegram` |
| A topic per project | `keel extensions link telegram` |
| Which tool does this | `find_tool` (agents), `keel registry add URL` |
| See what went wrong | `keel log --level warn` |
| What an agent sees | `keel agent-guide` |

## See Also

- [Keel on GitHub](https://github.com/Eganathan/keel) - Source, the guide and the specification
- [Keel on PyPI](https://pypi.org/project/keelhq/) - Install and release notes
- [Working with Keel](/skills/working-with-keel/) - A skill for an agent or a person using Keel step by step
- [Git](/tools/git/) and [jq](/tools/jq/) - The tools Keel's files are made to work with
- [Managing AI Agents](/ai/managing-ai-agents/) - Ways of working with coding agents
