---
title: "Aliasly"
date: 2026-12-08T00:00:00Z
draft: false
description: "Cheatsheet for Aliasly (al): short names for long commands, with parameters, profiles and git sync."
categories: ["tools"]
tags: ["aliasly", "cli", "shell", "alias", "git", "productivity"]
---

## Overview

Aliasly gives long terminal commands short names. The command is `al`. Aliases can take parameters with defaults, are grouped into profiles, and can be kept in your own git repository. It runs on macOS and Linux, and works with Zsh, Bash and Fish.

This page describes version 0.3.0.

## Installation

The install script downloads the latest release and sets up your shell.

```bash
# Install the latest release to /usr/local/bin (may ask for sudo)
curl -fsSL https://raw.githubusercontent.com/Eganathan/aliasly/refs/heads/master/scripts/install.sh | bash

# The script adds this line to your shell config
eval "$(al init)"      # Zsh and Bash
al init | source       # Fish
```

Open a new terminal afterwards.

## Everyday commands

These manage and run your aliases. `gs` (`git status`) comes ready to use.

```bash
al add                 # create an alias, step by step
al list                # what is loaded now
al remove gs           # delete one (asks first)
al config              # edit in the browser; Ctrl+C stops it
al gs                  # run an alias
gs                     # the same, once shell integration is on
al                     # search your aliases and run one
al show gp feature-x   # print the command without running it
```

## Bring in your existing aliases

Import turns the aliases you already have into Aliasly ones.

```bash
al import --shell              # reads your shell config files, shows what it found, asks
al import --shell ~/my.zsh     # a file of your choice
al import --shell -p work      # into a profile
```

The files are only read. Aliases that change the current shell, such as `cd`, stay where they are.

## For AI agents

These tell an agent which aliases exist and how to use them.

```bash
al agent                       # the instructions for an agent
al agent --write CLAUDE.md     # or AGENTS.md; writing again replaces only its block
al list --brief                # one line per alias
al list --json                 # every detail
```

An alias can run any command, so do not auto-approve `al *` in your agent. Approve the ones you trust.

## Parameters

Write `{{name}}` where a value goes. `al add` asks whether it is required and what the default is.

```yaml
# in ~/.config/aliasly/config.yaml
- name: gp
  command: git push origin {{branch}}
  description: Push a branch
  params:
    - name: branch
      default: main
```

Here is what that alias runs:

```bash
gp                     # git push origin main
gp feature-x           # git push origin feature-x
gp feature-x --force   # extra arguments go to the end
```

Values you type are treated as text, so `$(...)`, `;` and quotes are not run. If one value must split into several words, such as `"-a -l"`, set `raw: true` on that parameter. Commands that read their input a second time (`eval`, `sh -c`, `ssh`) still need care.

## Profiles

Your default aliases are always loaded. A profile adds a set on top and wins when both use a name.

```bash
al profile new work          # empty profile
al profile new home --copy   # starts with your default aliases
al add -p work               # add an alias to a profile
al use work                  # switch
al use default               # only the default aliases
al profile                   # list; * marks the one in use
al remove deploy -p work     # delete from a profile
al profile remove home       # delete a profile (asks first)
```

## Keep profiles in git

Use your own repository, private if the commands say anything about your work. Your installed `git` signs in.

```bash
al source add git@github.com:you/aliases.git
al push                      # shows the changes, asks, then publishes

# on another computer
al source add git@github.com:you/aliases.git
al sync                      # shows every new or changed command, then asks
al sync --check              # only show what would change

al source                    # which repository is set
al source remove             # forget it; local profiles stay
```

Keep these limits in mind:

- Only profiles are published, never your default aliases.
- Nothing syncs by itself.
- Removing a profile is shared by `al push` and `al sync`, after you review it.
- Do not put passwords or tokens in commands you push.

The file format is in the [profile specification](https://github.com/Eganathan/aliasly/blob/master/docs/profile-spec.md).

## Backup, update, feedback

Use these to move your aliases, keep Aliasly current and report problems.

```bash
al export backup.yaml          # your default aliases
al import backup.yaml          # add the ones you do not have
al version                     # also: al -v
al update --check              # is there a newer release?
al update                      # install it
al feedback "what went wrong"  # opens a filled-in GitHub issue
al feedback --idea "an idea"
al uninstall                   # asks before each step
```

## Troubleshooting

The most likely problems and their fixes:

| Problem | Fix |
|---|---|
| `gs: command not found` | Check the `al init` line is in your shell config, then open a new terminal. |
| A new alias is missing in Bash or Fish | Press Enter once; it loads at the next prompt. |
| It does not work in a script or an AI agent's shell | Use `al gs`; the short form needs an interactive shell. |
| A shell alias with the same name runs instead | Remove it with `unalias gs`, or rename yours. |
| `al push` says there are changes to sync | Run `al sync` first, then push. |
| An alias named `sync`, `ls` or `show` runs something else as `al <name>` | Those are Aliasly commands. Type the alias name on its own. |

## Quick Reference

The commands you will use most:

| Task | Command |
|---|---|
| Add an alias | `al add` |
| Import shell aliases | `al import --shell` |
| Preview a command | `al show <name>` |
| Set up an AI agent | `al agent --write CLAUDE.md` |
| List aliases | `al list` |
| Edit in the browser | `al config` |
| New profile | `al profile new work` |
| Switch profile | `al use work` |
| Set the repository | `al source add <git-url>` |
| Publish profiles | `al push` |
| Get profiles | `al sync` |
| Update Aliasly | `al update` |
| Report a problem | `al feedback` |

## See Also

- [Aliasly website](https://aliasly.eknath.dev/) - Install and overview
- [How Aliasly is built](https://projects.eknath.dev/projects/aliasly/) - The design
- [Aliasly on GitHub](https://github.com/Eganathan/aliasly) - Source and releases
- [Bash](/programming/bash/) and [Git](/tools/git/) - What aliases usually wrap
