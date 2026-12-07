# Contributing to QuickRef

QuickRef has three areas, by Eganathan R. **Cheatsheets** are short pages you scan (commands and syntax). **Skills** are procedures you run, one step at a time. **Trove** is a shelf of other people's work worth coming back to (talks, playlists, fonts, palettes, tools), each with a reason. Fixes, corrections and new pages are welcome.

## Where things live

```text
content/<section>/<name>.md     a cheatsheet (programming, tools, platforms, ai, math)
content/skills/<name>.md        a skill: a procedure with a check on every step
content/trove/<name>.md         an entry in the Trove, with the reason it is useful
themes/quickref/                layouts, styles and scripts
hugo.toml                       site config
```

Every page also has a Markdown copy at `<page>/index.md`. Only the pages in `content/skills/` are also served as `<page>/skill.md`, the agent skill file (their front matter has `outputs: ["HTML", "Markdown", "Skill"]`). The Edit link in each article header opens that page's Markdown on GitHub.

## Page format

Follow `how-to-write.md` and look at a neighbouring page such as `content/tools/curl.md` or `content/tools/adb.md`.

```yaml
---
title: "Tool Name"
date: 2026-01-01T00:00:00Z
draft: false
description: "One sentence, 150 characters or fewer."
categories: ["tools"]        # must match the folder name
tags: ["a", "b", "c"]        # 3 to 6
---
```

House pattern: Overview, Setup (or Installation), grouped sections of commented snippets, Troubleshooting, a Quick Reference table, See Also.

## Rules

- Public sources only. Never reference private repositories, internal names or credentials.
- Link to official documentation and check every link opens.
- Examples must work as written. Say what you did and did not run.
- A skill needs a `name` in its front matter and, for every step, a Do, an Output and a Guard (see `content/skills/problem-solving.md`).

## Writing a skill page

The method is in `content/skills/technical-writing.md` (Writing a Technical Article): reader first, everything introduced before it is used, facts with sources, easy for agents, connected to other articles. These are the QuickRef mechanics.

Front matter for a page in `content/skills/`:

```yaml
name: my-skill                # lowercase letters and hyphens, up to 64 characters
description: "..."            # for people; 115 characters or fewer so cards do not cut it
skill_description: "..."      # for agents: what it does and when to use it; up to 1024 characters
key_steps: [2, 7]             # optional: steps to highlight on the map of steps
step_helpers: {"2": ["Some Reference Section"]}   # optional: reference sections to show inside that step
```

Under `## The Steps`, each step looks like this:

```markdown
### 2. Title of the step

*A one-line question in plain words.*

**Why it matters:** optional, one or two sentences.

- Do: what to do.

**New words:** **term**: its meaning. (only if the step introduces words)
**Output:** what to write down.
**Guard:** a check. If it fails, don't go on.
**If it fails:** optional.
```

A `## Worked Example: ...` section may hold a text block with one line per step: the step number, a label, two or more spaces, then the text. Lines that begin with spaces continue the previous line. Each line then appears inside its own step.

Before opening a pull request, read the page in the order a reader meets it, and make sure no step number, term or section is mentioned before it has been introduced.

## Adding to the Trove

An entry is a link to something on another site that is worth coming back to, such as a talk, a playlist, a font or a palette. One small file in `content/trove/`; `hugo new trove/<name>.md` starts it. These front matter keys are needed:

```yaml
title: "Name of the thing"
description: "One short sentence: what it is."
refkind: "talk"           # channel, talk, video, playlist, article, tool, font, palette or collection
video: "D3jloL-birg"      # optional: a YouTube video id, played on the page when the reader presses play
start: 109                # optional: seconds to start the video at
cta: "https://"           # optional: a second link, shown as the main button
cta_label: "Read the guide"
# playlist: "PL..."       # or a YouTube playlist id
link: "https://example.com/"
why: "One or two sentences: why it is useful. An entry without a reason does not belong."
added: 2026-12-06
```

`tags` are optional; use words that already exist, for example the speaker's name. Do not name a key `kind` or `url`: Hugo reserves both. A `channel` entry is a person or channel worth following (it sits with the talks, videos and playlists); link their channel or site and say why it is useful. Embeds load from YouTube only after the reader presses play. Pages are grouped on the home page by `refkind`.

The group a cheatsheet shows under on the home page comes from its folder: `programming` is Languages, `tools` is Command-line tools, `platforms` is Platforms and bots, `ai` is AI, `math` is Mathematics.

## Check it locally

```bash
hugo server --buildDrafts --renderToMemory     # then open http://localhost:1313
```

Use memory rendering for previews, and a temporary `--destination` for validation builds, so the tracked `public/` output is not rewritten.

## Pull requests

1. Branch from `master`, one topic per pull request.
2. Fill in the pull request template.
3. Merging into `master` deploys the site.
