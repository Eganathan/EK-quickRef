---
title: "GitHub CLI (gh)"
date: 2026-12-19T00:00:00Z
draft: false
description: "GitHub from the terminal: sign in, repositories, pull requests, issues, Actions runs, releases, and secrets, variables and environments for CI."
categories: ["tools"]
tags: ["gh", "github", "cli", "github-actions", "secrets", "ci-cd", "release"]
---

## Overview

`gh` is GitHub's own command-line tool. It does on the command line what you'd otherwise click through on github.com: pull requests, issues, Actions runs, releases, and the **secrets** a workflow uses. Git itself is in the [Git](/tools/git/) cheatsheet; this page is the GitHub side.

Most commands take `-R owner/repo` to work on a repository other than the one you're in.

## Installation

```bash
# macOS
brew install gh

# Ubuntu/Debian: see https://github.com/cli/cli/blob/trunk/docs/install_linux.md

# Windows
winget install --id GitHub.cli
```

## Sign In

```bash
gh auth login                 # in the browser, or with a token
gh auth status                # who you are, and the token's scopes
gh auth refresh -s workflow   # add a scope, for example to push workflow files
gh auth setup-git             # let git use gh's login for https remotes
```

## Secrets

Secrets are values a workflow reads as `${{ secrets.NAME }}`. GitHub never shows a secret again after it is set: `gh` can list the names and dates, never the values.

### Set a secret

```bash
# Asks for the value, without showing it. The safest way to type a password.
gh secret set NAME

# From a file: a JSON key, a certificate. The file's contents become the value.
gh secret set PLAY_SERVICE_ACCOUNT_JSON < service-account.json

# A binary file, as base64 (decode it in the workflow with base64 -d)
base64 -i upload.jks | gh secret set ANDROID_KEYSTORE_BASE64

# Several at once from a dotenv file (NAME=value lines)
gh secret set -f .env.ci
```

Avoid `gh secret set NAME --body "value"` for real secrets: the value goes into your shell history.

### Where a secret lives

| Scope | Flag | Who can read it |
|---|---|---|
| Repository | (none) | Every workflow in the repository |
| Environment | `--env release` | Only jobs with `environment: release`, under that environment's rules |
| Organization | `--org my-org --repos "a,b"` | The repositories you list (`--visibility selected`), or all private ones |
| Your user (Codespaces) | `--user` | Your Codespaces |
| Dependabot | `--app dependabot` | Dependabot's runs, which can't read Actions secrets |

```bash
gh secret set ANDROID_KEY_PASSWORD --env release -R owner/repo
gh secret set NPM_TOKEN --org my-org --repos "web,api"
```

### List and delete

```bash
gh secret list                        # repository secrets: names and when they were set
gh secret list --env release          # an environment's secrets
gh secret list --org my-org
gh secret delete OLD_TOKEN
gh secret delete OLD_TOKEN --env release
```

### Rotate a secret

Set it again with the same name: the new value replaces the old one, and the next run uses it. Revoke the old one where it came from (the service, the cloud console), because GitHub only forgets its copy.

## Variables

Variables are for settings that aren't secret, read as `${{ vars.NAME }}`. Unlike secrets, their values can be read back.

```bash
gh variable set PLAY_RELEASE_STATUS --body completed
gh variable set REGION --env production --body eu-west-1
gh variable list
gh variable get PLAY_RELEASE_STATUS
gh variable delete PLAY_RELEASE_STATUS
```

## Environments

An environment holds its own secrets and rules: which branches or tags may use it, and who must approve. `gh` has no `environment` command, so use `gh api`:

```bash
R=owner/repo

# Create (or update) the environment "release", usable only by tags that match v*
gh api -X PUT repos/$R/environments/release \
  -F 'deployment_branch_policy[protected_branches]=false' \
  -F 'deployment_branch_policy[custom_branch_policies]=true'
gh api -X POST repos/$R/environments/release/deployment-branch-policies -f name='v*' -f type=tag

# List environments, and an environment's branch and tag rules
gh api repos/$R/environments --jq '.environments[].name'
gh api repos/$R/environments/release/deployment-branch-policies --jq '.branch_policies[] | "\(.type) \(.name)"'
```

In the workflow, `environment: release` on a job gives that job the environment's secrets. For a job that also runs by hand from a branch: `environment: ${{ github.ref_type == 'tag' && 'release' || '' }}`.

## Actions Runs

```bash
gh run list                            # latest runs
gh run list --workflow release.yml --limit 5
gh run watch                           # pick a running run and follow it
gh run watch <id> --exit-status        # exits non-zero if the run fails, for scripts
gh run view <id>                       # jobs and their results
gh run view <id> --log-failed          # only the logs of the failed steps
gh run rerun <id> --failed             # run the failed jobs again
gh run cancel <id>
gh run download <id> -n android        # download one artifact

gh workflow list
gh workflow run release.yml --ref my-branch   # start a workflow_dispatch workflow
```

## Releases

```bash
gh release create v1.0.0 out/* --title "App 1.0.0" --notes-file RELEASES.md --verify-tag
gh release create v1.0.0-rc.1 out/* --prerelease --generate-notes
gh release list
gh release view v1.0.0
gh release download v1.0.0 -p '*.apk'
gh release upload v1.0.0 extra.zip --clobber
gh release delete v1.0.0-rc.1 --cleanup-tag
```

A file that has the same name in every release is always at `https://github.com/owner/repo/releases/latest/download/<file>`.

## Pull Requests

```bash
gh pr create --fill                    # title and body from the commits
gh pr create --draft --base main
gh pr list
gh pr view 42 --web
gh pr checkout 42
gh pr diff 42
gh pr checks 42 --watch
gh pr review 42 --approve
gh pr merge 42 --squash --delete-branch
```

## Issues

```bash
gh issue create --title "..." --body "..." --label bug
gh issue list --state open --label bug
gh issue view 12
gh issue comment 12 --body "Fixed in v1.0.1"
gh issue close 12
```

## Repositories

```bash
gh repo create my-app --public --source . --push
gh repo clone owner/repo
gh repo view --web
gh repo fork owner/repo --clone
gh repo edit --enable-issues=false
```

## The API

`gh api` calls any GitHub REST or GraphQL endpoint with your login:

```bash
gh api repos/owner/repo --jq '.default_branch'
gh api user --jq .login
gh api repos/owner/repo/releases/latest --jq '.tag_name'
gh api --paginate repos/owner/repo/issues --jq '.[].title'
gh api -X PATCH repos/owner/repo -f description="New description"
```

## Quick Reference

| Task | Command |
|---|---|
| Set a secret, typed | `gh secret set NAME` |
| Set a secret from a file | `gh secret set NAME < file.json` |
| An environment's secret | `gh secret set NAME --env release` |
| See which secrets exist | `gh secret list` (`--env release`) |
| Set a variable | `gh variable set NAME --body value` |
| Follow a run | `gh run watch` |
| Why did it fail | `gh run view <id> --log-failed` |
| Run failed jobs again | `gh run rerun <id> --failed` |
| Make a release | `gh release create v1.0.0 files…` |
| Open a pull request | `gh pr create --fill` |

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The workflow sees an empty secret | It's an environment secret, and the job has no `environment:`; or a pull request from a fork, which gets no secrets | Add `environment:` to the job; check `gh secret list --env NAME` |
| "not allowed to deploy to release" | The environment only lets certain branches or tags in | Run from a matching tag, or give the job the environment only for tags |
| `HTTP 403` when pushing a workflow file | The token lacks the `workflow` scope | `gh auth refresh -s workflow` |
| A secret shows in a log | It was printed in a changed form (base64, split up), so GitHub couldn't mask it | Rotate it at once; never echo secrets |
| `gh` acts on the wrong repository | It uses the current folder's remote | Add `-R owner/repo` |

## See Also

- [Git](/tools/git/) - the version control commands
- [Compose Multiplatform](/skills/compose-multiplatform/) - a release workflow that uses an environment and these secrets
- [GitHub CLI manual](https://cli.github.com/manual/) - every command
- [Using secrets in GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)
- [Managing environments for deployment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
