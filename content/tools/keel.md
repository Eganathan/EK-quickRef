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

Keel is alpha (see `keel --version`). This page describes Keel as of 25 December 2026. If a command is missing, update Keel. Every command takes `--json` for machine-readable output and `-w PATH` to name a workspace; otherwise it finds `.keel/` from the current folder upward.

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
keel capture off                    # stop the Stop hook recording finished work (on undoes it)
keel doctor                         # check the workspace files; --fix repairs safely, --undo reverts
```

With the hooks installed, an agent that stops with changed files and nothing recorded gets one todo and one changelog row written for it.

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
keel update todos old-idea --field drop_reason="not needed"
keel move todos old-idea dropped                    # give up on it (an older workspace: keel upgrade first)
keel claim todos fix-login                          # keep two sessions off the same item
keel release todos fix-login
keel batch ops.jsonl                                # many operations, all or nothing
```

## Hand a job to a project's agent

```bash
keel ask @website add an export button     # a todo for that project, queued for the crew
keel ask @website fix the header --run     # and start now
keel crew add fix-login                    # queue a todo you already have
keel crew run --watch                      # headless agents, one per project, in parallel
keel crew status                           # ready, waiting for you, held and why
keel crew answer fix-login "keep the old URL"
keel crew ls                               # the jobs, newest first (--all adds finished ones, --project P)
keel crew show fix-login                   # one job: its steps, cost and documents
keel crew platform                         # what each project is built for, and the specs its agents get
keel crew allow website                    # let Keel run that project's own check command here
keel crew plan website "sell gift cards"   # one goal, split into jobs you approve once
```

A job runs only where `keel guard install` was done and nothing is uncommitted. The agent commits, cannot push, and leaves the todo in testing. Questions reach you on Telegram if it is linked.

A flow is the team that works a job. Choose one with `--flow`, or leave it on `auto` and a project manager picks:

```bash
keel ask @website why is the build slow --flow research   # a question; nothing changes
keel ask @website draft the release post --flow write     # a draft; nothing is published
keel ask @website fix the footer link --flow quick        # a worker, then QA
keel ask @website add search --flow full                  # a plan for your yes, then build and QA
keel ask @website redesign the header --flow ui           # as full, with a designer
```

The web page (`keel ui`) adds what the terminal does not have:

- **Watch and answer:** each role's turn on one timeline, with approve and stop.
- **Try it and Ship:** serve the finished project on your computer, then check and push it on your click.
- **Library:** skills (how to do one kind of work), specs (a standard to meet) and resources (things to read). Name one in a job with `@skill:name`, `@spec:name` or `@resource:name`.

A workspace's `crew/config.json` may name its own check or preview command. Keel shows it and runs it only after you allow it on your computer.

## Connect GitHub, a chat or a memory

An add-on is a small program that connects Keel to another service. Each one is off until you switch it on.

```bash
keel addons                     # what there is, and what is on
keel addons on github           # issues and pull requests
keel addons check github        # does it work, and what is missing
keel issues                     # open issues of your projects' repositories (--refresh asks again now)
```

The page under Settings, Add-ons shows the steps and the exact permissions a token needs. [How to write an add-on](https://github.com/Eganathan/keel/blob/main/docs/addons.md) covers bringing your own.

## Open the page from a server or a phone

```bash
keel ui                         # over SSH it prints the command to run on your own computer
tailscale serve --bg 8765       # once, for a phone; then Settings, Phone
```

The phone route needs [Tailscale](https://tailscale.com/download) on both devices, or another private https address. I have not tried it with a real phone yet.

## Rules enforced by code

```bash
keel guard install              # git hooks: no AI attribution, the right author, no push without a yes
keel guard install --claude     # also stop Claude Code going around them
keel guard approve              # your yes for one push of this repository
keel guard status               # what is installed, and which settings apply
```

## Keep `.keel/` out of a public repository

```bash
keel private                    # hide it from the project's Git, in its own repository
keel private --keep             # or keep it in the project, and stop asking
keel private --clone <address>  # a new machine
keel save -m "notes"            # commit the workspace locally
keel sync --dry-run             # see what would come in and go out
keel sync                       # merge after your yes, then send
```

## Your memory in the briefing (Smriti)

Put the address and key of your [Smriti](https://projects.eknath.dev/smriti/) in `~/.smriti.env`, readable by you only:

```bash
export SMRITI=https://your-server.example/api/v1/smriti
export SMRITI_KEY=your-key
```

`keel briefing` and crew agents then include your preferences, goals, to-dos and notes. If 0.1.0a8 failed here with a certificate error on a Mac, update to 0.1.0a9.

## See what agents cost

```bash
keel usage collect      # count new Claude Code sessions (a session hook does this)
keel usage report       # one month, per project, and what stands out
keel improve            # the crew's cost by role and job, failures and questions
keel improve look       # ask Claude once what could be better (a paid call, 1 US dollar at most)
keel eval report        # tasks done in two or more ways, compared
```

## Testing to live

```bash
keel confirm                        # lists changelog rows waiting in testing
keel confirm "search list"          # a keyword confirms matching rows and moves their todos to done
keel confirm --version 9.1          # a version's rows, and its release goes live
keel confirm --all --dry-run        # say what would change, change nothing
```

## Actions (saved scripts)

An action is a Markdown file plus a script in `.keel/actions/`. One your agent saves is ready at once. One you add or edit by hand waits until you approve the exact files.

```bash
keel actions new tidy                 # a small action that already passes check
keel actions list                     # each action and where it stands
keel actions show tidy                # what an approval would cover
keel actions approve tidy             # prints the files it covers, then approves them
keel actions check tidy               # files and syntax, and its own tests once approved
keel actions run tidy --arg name=x    # or: keel run tidy
keel actions revoke tidy              # withdraw the approval (to switch off, see below)
keel actions remove tidy              # delete its files, approval and count
keel actions sync                     # write a slash command for each approved action
```

An approved action that does not listen to events becomes a Claude Code slash command, `/tidy`. An action can also listen: `on: before_move`, `match: collection=todos, to=in-progress`, `mode: block`.

## Run actions without an agent

Run a saved action yourself, from a terminal or the **Actions** page of `keel ui` (under Settings), keep a local server running, and switch things off.

A **background action** is one that keeps running, such as a local server. This is a whole one, `.keel/actions/preview.md`, with a hint for its argument and a list to pick from:

```yaml
---
title: Preview a site
description: Run one site locally with drafts, until stopped.
tier: read
run: preview.sh
args: site
arg.site: Which site to run
choices.site: blog, docs
background: true
---
Stop it when you are done.
```

The script beside it, `.keel/actions/preview.sh`, reads each argument as `KEEL_ARG_<NAME>`, so wrapping a script you already have is one line:

```bash
exec bash scripts/serve.sh "$KEEL_ARG_SITE"
```

Approve a file you wrote by hand, then start it, watch it and stop it:

```bash
keel actions approve preview
keel run preview --arg site=blog      # prints the state and any local address
keel actions running                  # what is running, and how earlier runs ended
keel actions log preview              # what it printed
keel stop preview                     # every copy; --arg site=blog for one
```

Switches turn an action or a project skill off without deleting it:

```bash
keel actions off preview              # cannot run or listen; running copies stop
keel actions on preview
keel skills                           # the skills in .claude/skills and their state
keel skills off release               # restart a Claude Code session that is already running
keel skills on release
```

What you switch off, your agent cannot switch back on. A switch is not a security lock: a program that can edit files can get around it. Skills are switched with Claude Code's [`skillOverrides`](https://code.claude.com/docs/en/skills) setting. Background actions need macOS or Linux.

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

An agent's client is shown 14 everyday tools plus `use_tool`, which runs any other one by name. Set `KEEL_TOOLS=all` to list them all.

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
| Open the web page | `keel ui` |
| Crew jobs | `keel crew status` |
| Archive old finished items (preview, then move) | `keel compact`, `keel compact --apply` |
| Picture of a local page | `keel shot http://localhost:1313/ --name home` |
| Confirm testing work | `keel confirm "keyword"` |
| Run a saved script | `keel run id` |
| Stop a running one | `keel stop id` |
| What is running | `keel actions running` |
| Switch an action or skill off | `keel actions off id`, `keel skills off name` |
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
