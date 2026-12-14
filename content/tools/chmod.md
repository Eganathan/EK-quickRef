---
title: "chmod"
date: 2026-12-14T00:00:00Z
draft: false
description: "File permissions with chmod: octal and symbolic forms, common modes, special bits and umask."
categories: ["tools"]
tags: ["chmod", "permissions", "linux", "cli", "files"]
---

## Overview

`chmod` sets who may read, write and run a file. Every file has permissions for three classes: the **user** who owns it (`u`), its **group** (`g`) and **others** (`o`). `a` means all three.

## Numbers

Add the values for each class: read is 4, write is 2, run (execute) is 1.

| Digit | Permissions |
|---|---|
| `7` | `rwx` |
| `6` | `rw-` |
| `5` | `r-x` |
| `4` | `r--` |
| `3` | `-wx` |
| `2` | `-w-` |
| `1` | `--x` |
| `0` | `---` |

The three digits are for the user, the group and others, in that order.

## Common Modes

| Mode | Text | Use it for |
|---|---|---|
| `644` | `rw-r--r--` | Ordinary files |
| `600` | `rw-------` | Private files, such as SSH private keys |
| `755` | `rwxr-xr-x` | Directories and programs |
| `700` | `rwx------` | Private directories, such as `~/.ssh` |
| `664` | `rw-rw-r--` | Files shared with a group |
| `775` | `rwxrwxr-x` | Directories shared with a group |

`777` lets everyone read, write and run. It is almost never the right fix.

```bash
chmod 644 notes.txt
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519
```

## Changes by Letter

Write who, then `+` (add), `-` (remove) or `=` (set exactly), then the permissions.

```bash
chmod +x script.sh          # add run for everyone the umask allows
chmod u+x script.sh         # only the owner may run it
chmod go-w file             # group and others may not write
chmod a=r file              # everyone may only read
chmod g=u file              # give the group what the owner has
chmod u+x,go-w file         # several changes at once
```

## Whole Folders

`X` adds run permission only to directories, and to files that someone can already run. It avoids making every file executable.

```bash
# Owner full, group read, others nothing
chmod -R u=rwX,g=rX,o= project/

# Or treat directories and files separately
find project -type d -exec chmod 755 {} +
find project -type f -exec chmod 644 {} +
```

On a directory, `r` lists the names, `w` creates and deletes inside it, and `x` lets you enter it.

## Special Bits

A fourth digit in front sets these.

| Bit | Number | Text | Effect |
|---|---|---|---|
| Setuid | `4000` | `s` in the user's run place | A program runs as its owner |
| Setgid | `2000` | `s` in the group's run place | A program runs as its group; new files in a directory take its group |
| Sticky | `1000` | `t` in the others' run place | In a directory, only the owner of a file (or of the directory) may delete it |

```bash
chmod 2775 shared/     # new files keep the folder's group
chmod 1777 dropbox/    # everyone may add, only owners may delete
```

A capital `S` or `T` in a listing means the bit is set without run permission under it.

## umask

The **umask** takes permissions away from newly made files and directories. With `022`, new files get `644` and new directories `755`.

```bash
umask          # show it
umask 077      # new things are private, for this shell
```

## See the Permissions

```bash
ls -l file                  # text form
stat -c '%a %n' file        # number, GNU/Linux
stat -f '%Lp %N' file       # number, macOS
```

## See Also

- [chmod manual](https://man7.org/linux/man-pages/man1/chmod.1.html) - every option of the GNU version
- [Bash](/programming/bash/) - testing permissions in scripts
- [Git](/tools/git/) - Git records only whether a file is executable
