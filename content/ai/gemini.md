---
title: "Antigravity CLI (was Gemini CLI)"
date: 2025-08-18T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "A quick reference for Google's Antigravity CLI (agy), which replaced Gemini CLI for personal accounts: install, sign in, commands, settings, permissions, hooks, MCP, skills and migration."
categories: ["ai"]
tags: ["gemini", "antigravity", "agy", "cli", "ai", "google", "hooks"]
---

## What changed

On **18 June 2026** Google moved personal users from Gemini CLI to **Antigravity CLI** (`agy`). Checked against the official docs on 14 December 2026.

| You use | Use this now |
| --- | --- |
| A free account, Google AI Pro or Ultra | Antigravity CLI (`agy`) |
| A Gemini Code Assist Standard or Enterprise licence, or Google Cloud | Gemini CLI still works |
| A paid Gemini or Gemini Enterprise Agent Platform API key | Gemini CLI still works |

Antigravity is more than the CLI: there is also a desktop app, the Antigravity IDE, and editor extensions (VS Code, JetBrains, Zed and others). All are on the [download page](https://antigravity.google/download). This page covers the CLI.

## Install

```bash
# macOS and Linux
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://antigravity.google/cli/install.ps1 | iex
```

```bash
agy --version   # check the install
agy update      # update
```

The macOS and Linux installer puts the binary in `~/.local/bin/agy`.

## Sign in

| Command | What it does |
| --- | --- |
| `agy login` | Sign in through the browser |
| `agy login --no-browser` | Print a URL and paste the code back (SSH, servers) |
| `agy login --status` | Exit code 0 if signed in, 1 if not |
| `agy logout` | Sign out |

To use your own Gemini API key, set both of these. The environment variable alone does nothing.

In `~/.gemini/antigravity-cli/settings.json`:

```json
{ "modelProvider": "gemini" }
```

```bash
export GEMINI_API_KEY="your-api-key"
```

## Everyday commands

| Command | What it does |
| --- | --- |
| `agy` | Start an interactive session in the current folder |
| `agy -i "prompt"` | Start a session with a first prompt |
| `agy -p "prompt"` | Run one prompt, print the answer, exit |
| `agy -c` | Continue the last conversation |
| `agy --conversation <id>` | Resume a specific conversation |
| `agy models` | List the models you can use |
| `agy --model <slug>` | Pick a model (an unknown slug is an error) |
| `agy --effort high` | Reasoning effort: `low`, `medium`, `high`, `xhigh`, `max` (depends on the model) |
| `agy --add-dir ../other` | Add another folder to the workspace |
| `agy usage` | Show your quota |

## Scripts and automation

Sign in once with an interactive `agy` session first. Without that, a run with no terminal fails with `authentication required`.

```bash
# The answer goes to stdout, diagnostics to stderr
agy -p "Summarize README.md for a non-technical user." > summary.md

# Machine-readable output: text (default), json or stream-json
agy -p "List the TODOs in this project." --output-format json

# Give a long task a time limit
agy -p "Explain the architecture of this codebase." --print-timeout 15m
```

> **Warning:** old `gemini` pipes do not carry over as they are. `cat file | agy -p "..."` is not in the docs, and in version 1.5.25 the piped text was not read. Name the file in the prompt instead. For structured input on stdin, use `--input-format stream-json` with `--output-format stream-json`.

## Modes and permissions

Press **Shift+Tab** to cycle modes in a session, or pass `--mode` for one run.

| Mode | Behaviour |
| --- | --- |
| default | Shows a diff before writing files, asks before running commands |
| `accept-edits` | Edits files without asking, still asks before commands |
| `auto` | Edits files and runs commands in a sandbox; checks anything that needs to leave it. Personal accounts only |
| `plan` | Outlines a plan before editing |

```bash
agy --mode plan
agy --sandbox                        # restrict what terminal commands can do
agy --dangerously-skip-permissions   # approve everything: only in a throwaway environment
```

Allow, ask and deny rules are managed with `/permissions`. Deny rules apply in every mode.

## Inside a session

| Command | What it does |
| --- | --- |
| `/help` | Help |
| `/model` | Switch model; `/model <slug> <prompt>` uses it for one prompt |
| `/plan` | Plan before acting |
| `/resume` | Open an earlier conversation |
| `/rewind` | Undo back to an earlier point |
| `/clear` | Start a new conversation |
| `/compact` | Shrink the conversation history |
| `/context` | See what fills the context |
| `/diff` | Review changes |
| `/permissions` | Manage permission rules |
| `/hooks` | List loaded hooks |
| `/mcp`, `/skills`, `/agents` | Manage MCP servers, skills and agents |
| `/usage` | Quota |
| `/config` | Settings |
| `/exit` | Quit |

| Key | What it does |
| --- | --- |
| `Esc` | Stop the reply, close a panel |
| `Shift+Tab` | Cycle modes |
| `Shift+Enter` or `Ctrl+J` | New line |
| `Ctrl+O` | Expand or collapse tool details |
| `Ctrl+G` | Write the prompt in your editor |
| `Ctrl+C` twice | Quit |

## Config files

| What | Project | Global |
| --- | --- | --- |
| Settings | | `~/.gemini/antigravity-cli/settings.json` |
| Instructions | `AGENTS.md`, `GEMINI.md`, `.agents/rules/*.md` | `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md` |
| Hooks | `.agents/hooks.json` | `~/.gemini/config/hooks.json` |
| MCP servers | `.agents/mcp_config.json` | `~/.gemini/config/mcp_config.json` |
| Skills | `.agents/skills/<name>/SKILL.md` | `~/.gemini/config/skills/` |
| Custom agents | `.agents/agents/<name>.md` | `~/.gemini/config/agents/` |
| Plugins | | `~/.gemini/config/plugins/<name>/` |

## Settings

Edit with `/config` (or `/settings`) in a session, or edit the JSON file. `--settings '{...}'` overrides keys for one run.

```json
{
  "$schema": "https://antigravity.google/schemas/v1/settings.json",
  "agentMode": "accept-edits",
  "toolPermission": "request-review",
  "enableTerminalSandbox": true,
  "notifications": true,
  "permissions": {
    "allow": ["command(git status)", "read_url(github.com)"],
    "ask": ["command(git push)"],
    "deny": ["write_file(.env)"]
  }
}
```

| Key | Default | What it sets |
| --- | --- | --- |
| `model` | `""` | Model chosen with `/model` |
| `agentMode` | `auto` where available, else `""` | Starting mode: `""`, `accept-edits`, `auto`, `plan` |
| `toolPermission` | `request-review` | `request-review`, `proceed-in-sandbox`, `always-proceed`, `strict` |
| `permissions` | | `allow`, `ask` and `deny` rules |
| `enableTerminalSandbox` | `false` | Run agent commands in an OS sandbox |
| `allowNonWorkspaceAccess` | `false` | Read and edit files outside the workspace |
| `artifactReviewPolicy` | `asks-for-review` | `always-proceed` stops waiting for plan reviews |
| `modelProvider` | `""` | `gemini` uses your own API key |
| `useG1Credits` | `false` | Spend AI credits when the quota runs out |
| `notifications` | `false` | Bell and desktop notice when it needs you or finishes |
| `editor` | `auto` | Editor for `Ctrl+G` (`auto` uses `$EDITOR`) |
| `editorMode` | `default` | `vim` for modal editing in the prompt |
| `colorScheme` | `terminal` | Theme |
| `verbosity` | `medium` | `low`, `medium`, `high` |
| `queuedMessages` | `queue` | `send-immediately` sends into the running turn |
| `historySize` | `2000` | Prompts kept in history; `-1` keeps all |
| `statusLine`, `title` | | Your own script for the status line or terminal title |

All keys: [CLI reference](https://antigravity.google/docs/cli/reference).

### Status line and title

The script gets the session state as JSON on stdin and prints the line.

```json
{
  "statusLine": { "type": "command", "command": "~/bin/agy-status.sh" },
  "title": { "command": "~/bin/agy-title.sh" }
}
```

## Permission rules

A rule is `action(target)`, with no space before the bracket. **Deny beats ask, ask beats allow.**

| Rule | Matches |
| --- | --- |
| `command(git)` | Commands starting with `git` |
| `command(regex:npm run (build\|lint\|test))` | A regular expression |
| `read_file(/path)`, `write_file(/path)` | A file or folder |
| `read_url(github.com)` | A domain |
| `mcp(server/tool)`, `mcp(server/*)` | MCP tools |
| `command(*)` | Everything of that kind |

Commands with `$(...)`, backticks, unusual redirects or variables such as `PATH=` need an exact full-line match. So does every command on Windows.

## Hooks

Hooks run your own command at fixed points. Put them in `.agents/hooks.json` or `~/.gemini/config/hooks.json`, **not** in `settings.json`. `/hooks` lists what is loaded.

| Event | Runs | Matcher |
| --- | --- | --- |
| `SessionStart` | Once, before the first model call | none |
| `PreInvocation` | Before each model call | none |
| `PreToolUse` | Before a tool runs | tool name |
| `PostToolUse` | After a tool runs | tool name |
| `PostInvocation` | After each model call | none |
| `Stop` | When the agent stops | none |

```json
{
  "no-force-push": {
    "PreToolUse": [
      {
        "matcher": "run_command",
        "hooks": [{ "type": "command", "command": "./scripts/no-force-push.sh", "timeout": 10 }]
      }
    ]
  },
  "reminder": {
    "PreInvocation": [{ "command": "./scripts/reminder.sh" }]
  }
}
```

Tool events take a `matcher` and a `hooks` list. The other events take the list of handlers directly. `timeout` is in seconds (default 30), and `"enabled": false` turns a hook off.

**Matcher:** a regular expression. `""` or `"*"` is every tool. Common names: `run_command`, `read_file`, `write_file`, `edit_file`, `search_web`, `call_mcp_tool`, `invoke_subagent`.

**Input and output:** JSON on stdin, JSON on stdout. Every hook gets `conversationId`, `workspacePaths`, `transcriptPath`, `modelName`, `lastUserInput`, `hookEventName` and `cwd`.

| Event | Also receives | Can return |
| --- | --- | --- |
| `SessionStart` | | `injectSteps` |
| `PreToolUse` | `toolCall` (`name`, `args`), `stepIdx` | `decision`, `reason`, `overwrite`, `permissionOverrides` |
| `PostToolUse` | `toolCall`, `result`, `error` | `overwriteResult` |
| `PreInvocation`, `PostInvocation` | `invocationNum`, `initialNumSteps` | `injectSteps`, `terminationBehavior` |
| `Stop` | `terminationReason`, `fullyIdle`, `continuationActive` | `decision: "continue"`, `reason` |

`PreToolUse` decisions: `allow` (default), `auto_approve`, `ask`, `force_ask`, `deny`, `deny_unless_prior_grant`.

> **Safety hooks fail open.** A crash, timeout, non-zero exit or bad JSON is ignored and the tool runs. To block, exit `0` and print `{"decision": "deny"}`.

```bash
#!/usr/bin/env bash
# scripts/no-force-push.sh (needs jq; denies if it cannot read the command)
cmd=$(jq -r '.toolCall.args.CommandLine') || cmd='push --force'

case "$cmd" in
  *'push --force'*) echo '{"decision": "deny", "reason": "No force push."}' ;;
  *) echo '{}' ;;
esac
```

## MCP servers

```bash
# Local server: put -- before the server's own command
agy mcp add -e GITHUB_PERSONAL_ACCESS_TOKEN=your-token github -- npx -y @modelcontextprotocol/server-github

# Remote server
agy mcp add --type http -H "Authorization: Bearer your-token" my-server https://api.example.com/mcp/

agy mcp list    # also: remove, enable, disable
```

In `mcp_config.json`, a server has `command` (local) or `serverUrl` (remote). Tool calls time out after 180 seconds; change it with `timeoutSeconds`.

```json
{
  "mcpServers": {
    "sqlite": { "command": "node", "args": ["server.js"], "env": { "DB": "app.db" } },
    "remote": { "serverUrl": "https://api.example.com/mcp/", "timeoutSeconds": 600 }
  }
}
```

## Skills, agents and plugins

A **skill** is a folder with a `SKILL.md`. The agent reads it when the description fits the task.

```markdown
---
name: code-review
description: Reviews code changes for bugs and style. Use when reviewing pull requests.
---

Steps to follow.
```

A **custom agent** is one Markdown file, for example `.agents/agents/code-auditor.md`. Pick it with `/agents` or `agy --agent code-auditor`.

```markdown
---
name: code-auditor
description: Audits code for security problems.
tools:
  - read_file
  - run_command
model: pro
commandExecutionPolicy: sandbox
---

You are a security auditor. Do not change files unless asked.
```

A **plugin** bundles skills, agents, rules, hooks and MCP servers.

```bash
agy plugin list
agy plugin install <name | GitHub URL | local path>
agy plugin enable <name>    # also: disable, uninstall
```

## Moving from Gemini CLI

1. Install `agy` and sign in.
2. Convert your extensions, now called plugins: `agy plugin import gemini`
3. Move project skills from `.gemini/skills/` to `.agents/skills/`.
4. Move MCP servers into `mcp_config.json`. For remote servers, rename `url` or `httpUrl` to `serverUrl`.

`GEMINI.md` is still read. `/migrate-agent-settings` can also bring MCP servers, skills and instructions over from Claude Code, Codex, Cursor or Gemini CLI. Full steps: [migration guide](https://antigravity.google/docs/cli/gcli-migration).

## Gemini CLI (if you still have access)

Needs Node.js 20 or newer.

```bash
npm install -g @google/gemini-cli   # or: brew install gemini-cli
npx @google/gemini-cli              # run without installing
```

| Command | What it does |
| --- | --- |
| `gemini` | Interactive session |
| `gemini -p "prompt"` | One prompt, then exit |
| `cat logs.txt \| gemini` | Send piped text |
| `gemini -i "prompt"` | Run a prompt, stay in the session |
| `gemini -r latest` | Resume the last session |
| `gemini -m flash` | Model: `auto` (default), `pro`, `flash`, `flash-lite` |
| `gemini --approval-mode plan` | `default`, `auto_edit`, `plan` or `yolo` |

## Plans and limits

Every plan includes the CLI. Free accounts get a quota that refreshes weekly; Google AI Pro and Ultra refresh every five hours, within a weekly limit. See [plans](https://antigravity.google/docs/plans).

## Official docs

- [Antigravity CLI reference](https://antigravity.google/docs/cli/reference)
- [Headless mode](https://antigravity.google/docs/cli/headless)
- [Modes](https://antigravity.google/docs/cli/modes)
- [Settings](https://antigravity.google/docs/settings) and [permissions](https://antigravity.google/docs/permissions)
- [Hooks](https://antigravity.google/docs/hooks)
- [MCP](https://antigravity.google/docs/mcp), [skills](https://antigravity.google/docs/skills), [subagents](https://antigravity.google/docs/subagents) and [plugins](https://antigravity.google/docs/plugins)
- [Transition announcement](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/)
- [Gemini CLI on GitHub](https://github.com/google-gemini/gemini-cli)
