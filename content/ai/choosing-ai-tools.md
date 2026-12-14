---
title: "Choosing an AI Tool and Model"
date: 2026-12-14T00:00:00Z
draft: false
description: "What each AI model and coding agent is good at, where it is weak, and which to pick for a job. Based on independent tests, checked 14 December 2026."
categories: ["ai"]
tags: ["ai", "llm", "coding-agents", "comparison", "claude", "gpt", "gemini"]
---

## Overview

Each AI model has an edge at some jobs and a weak spot at others. This page shows which is which, so you can pick by what you are doing.

A **model** is the thing that thinks, such as Claude Sonnet 5.5. A **coding agent** is the program that lets a model read and change your files, such as Claude Code. You choose them separately.

Results were checked on **14 December 2026** and come from independent testers. They change about monthly. A gap of one or two points means nothing.

## Who Has the Edge

| Your job | Pick | Also strong | What the test showed |
|---|---|---|---|
| Web pages and front ends | GPT-6.3 Astra | Claude Opus 5.5, Claude Fable 5.2 | [People's votes](https://arena.ai/leaderboard/code/webdev): Astra is far ahead, 1,951 against 1,818 |
| Building a whole app | GPT-6.3 Astra | Claude Fable 5.2, Claude Sonnet 5.5 | [Vibe Code Bench](https://www.vals.ai/benchmarks/vibe-code-v1-1-1): 85%, 84%, 81% |
| Terminal and command-line work | GPT-6.3 Astra | Claude Fable 5.2 | [Terminal-Bench 4.1](https://www.vals.ai/benchmarks/terminal-bench-4-1): 72%, then 66% |
| Fixing a bug shown in a screenshot | Claude Opus 5.5 | Claude Fable 5.2 | [SWE-bench Multimodal](https://www.vals.ai/benchmarks/swebench-multimodal): 70%, then 62%. Gemini 4 is not listed |
| Hard science and reasoning | Claude Fable 5.2 | GPT-6.3 Astra | [Humanity's Last Exam](https://artificialanalysis.ai/evaluations/humanitys-last-exam): 74% |
| Recalling facts | Claude Fable 5.2 | - | [AA-Omniscience](https://artificialanalysis.ai/evaluations/omniscience): 79% of answers right |
| Not making things up | Gemini 4 Carbon | - | Same test: guessed wrong 4% of the time when unsure. Fable 59%, Astra 64% |
| Office and professional work | Claude Opus 5.5 | Kimi K3.1 Pro, Claude Sonnet 5.5 | [GDPval-AA](https://artificialanalysis.ai/evaluations/gdpval-aa): all very close |
| Legal research | Gemini 4 Carbon or Neon | Gemini 4 Hydrogen | [Legal Research Bench](https://www.vals.ai/benchmarks/legal_research): 64% and 63%. Others 61% or less |
| Tax questions | Gemini 4 Neon | Gemini 4 Hydrogen, Carbon | [Tax Agent Bench](https://www.vals.ai/benchmarks/tax_agent_bench): 55%. Fable and Astra about 31% |
| Financial research | A near tie | Claude Fable 5.2, Gemini 4 Neon, Claude Opus 5.5 | [Finance Agent](https://www.vals.ai/benchmarks/fabv2-1): 69%, 69%, 68% |
| Creative writing | A near tie | Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Carbon | [People's votes](https://arena.ai/leaderboard/text/creative-writing): within a few points |
| Questions about your documents | Claude | - | [People's votes](https://arena.ai/leaderboard/document): the top six were Claude, before the newest models were added |
| Video or audio as input | Gemini | GPT-6.3 Astra takes audio | Claude takes text and images only |
| Making and editing images | GPT-Image | Gemini Nano Banana | [People's votes](https://arena.ai/leaderboard/text-to-image) |
| Making video | Gemini Omni | Kling, Grok Imagine | [People's votes](https://arena.ai/leaderboard/text-to-video) |

## What Each One Is Good At

**Focus** is what the maker says the model is built for. **Edge** and **weak spot** come from the tests above.

### Claude (Anthropic)

- **Focus:** long coding jobs, knowledge work and demanding reasoning.
- **Edge:** facts and hard reasoning, bugs shown in screenshots, office work, working from documents.
- **Weak spot:** takes text and images only, and makes no images, audio or video. Weak on tax questions.
- **Within the family:** Fable 5.2 for the hardest problems, Opus 5.5 for long coding and knowledge work, Sonnet 5.5 for a balance of speed and ability, Haiku 5.5 for sorting and extracting at volume.

### GPT (OpenAI)

- **Focus:** the hardest projects: complex coding, visual design and research.
- **Edge:** web front ends, terminal work, building apps, images. Astra is also quicker than other models near the top.
- **Weak spot:** more likely to guess than to say it does not know. Weak on tax questions.
- **Within the family:** Astra for the hardest work, Sol for everyday work, Terra for working from screens and controlling a computer, Luna for small focused jobs.

### Gemini (Google)

- **Focus:** software engineering, work across text, pictures, audio and video, and science.
- **Edge:** law and tax, admitting what it does not know, video and audio input, video generation.
- **Weak spot:** behind GPT and Claude on web front ends, and behind Astra on terminal work.
- **Within the family:** Carbon for the strongest reasoning, Neon for general top-level work, Hydrogen for everyday use.

### Kimi (Moonshot)

- **Focus:** coding, 3D creation and financial research. You can download it and run it yourself.
- **Edge:** office work, very long documents, terminal work (level with Gemini).
- **Weak spot:** law and tax. Its maker says not to rely on its web search yet.

### DeepSeek

- **Focus:** fast general work, with web search, file and scanned-page reading.
- **Edge:** very long answers, and it builds apps reasonably well for a small model.
- **Weak spot:** terminal work (30%, far behind). It led none of the tests here.

### Grok (xAI)

- **Focus:** coding, agent tasks and knowledge work.
- **Edge:** its older 4.3 and 4.20 models lead a test of [following instructions](https://artificialanalysis.ai/evaluations/ifbench).
- **Weak spot:** it led none of the other tests here.

## Compare Them Yourself

The same five tests, run by one tester (Vals AI) on the newest models. Each score is a percentage. Higher is better.

| Model | Building apps | Terminal work | Finance | Legal | Tax |
|---|---|---|---|---|---|
| Claude Fable 5.2 | 84 | 66 | **69** | 50 | 32 |
| Claude Opus 5.5 | 78 | 62 | 68 | 57 | 45 |
| Claude Sonnet 5.5 | 81 | 64 | 67 | 55 | 42 |
| GPT-6.3 Astra | **85** | **72** | 66 | 58 | 31 |
| GPT-6.2 Sol | 79 | 58 | 59 | 43 | 25 |
| Gemini 4 Neon | 80 | 64 | **69** | 63 | **55** |
| Gemini 4 Carbon | 76 | 64 | 67 | **64** | 52 |
| Gemini 4 Hydrogen | 76 | 54 | 65 | 61 | 52 |
| Kimi K3.1 Pro | 71 | 64 | 61 | 43 | 25 |
| DeepSeek V4.1 Flash | 75 | 30 | 63 | 51 | 44 |

The leaders cross over: one is ahead on one job and behind on the next.

{{< tool name="line-chart" title="Where the leaders differ" >}}
Test | Claude Fable 5.2 | GPT-6.3 Astra | Gemini 4 Neon
Apps | 84 | 85 | 80
Terminal | 66 | 72 | 64
Finance | 69 | 66 | 69
Legal | 50 | 58 | 63
Tax | 32 | 31 | 55
{{< /tool >}}

The matrix below ranks the models with building apps and terminal work counted three times over. To rank them for your own work, press **Open in Tools** and change the weights. Both charts come from [tools.eknath.dev](https://tools.eknath.dev/).

{{< tool name="decision-matrix" title="Which model suits your work?" scale="100" criteria="Apps 3, Terminal 3, Finance 1, Legal 1, Tax 1" >}}
Claude Fable 5.2: 84, 66, 69, 50, 32
Claude Opus 5.5: 78, 62, 68, 57, 45
Claude Sonnet 5.5: 81, 64, 67, 55, 42
GPT-6.3 Astra: 85, 72, 66, 58, 31
GPT-6.2 Sol: 79, 58, 59, 43, 25
Gemini 4 Neon: 80, 64, 69, 63, 55
Gemini 4 Carbon: 76, 64, 67, 64, 52
Gemini 4 Hydrogen: 76, 54, 65, 61, 52
Kimi K3.1 Pro: 71, 64, 61, 43, 25
DeepSeek V4.1 Flash: 75, 30, 63, 51, 44
{{< /tool >}}

## Coding Agents

| Agent | Models | Its edge | Pick it when |
|---|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/overview) | Claude | Several agents at once, tasks on a schedule, remote control, runs in CI | You want long jobs done in your own repository |
| [Codex](https://learn.chatgpt.com/docs/cli) | GPT | Reviews your changes before you commit, runs in a sandbox, cloud tasks that carry on while your computer sleeps | You want to hand off a task and check the result |
| [Antigravity](https://antigravity.google/docs) | Gemini and partner models | Tests your interface in a browser, shows its plan and changes for review, teams of agents | You build user interfaces |
| [GitHub Copilot](https://docs.github.com/en/copilot/get-started/what-is-github-copilot) | Several makers | Takes a GitHub issue through to a pull request | Your team works on GitHub |
| [Grok Build](https://grok.com/pricing) | Grok and others | An editor with cloud agents, automations and code review | You want the agent inside an editor. This is Cursor, [renamed](https://en.wikipedia.org/wiki/Cursor_(company)) |

Some of these features need a paid plan.

The [Coding Agent Index](https://artificialanalysis.ai/agents/coding-agents) scores an agent and a model together: Antigravity with Gemini 4 Neon scored 59, Claude Code with Claude Fable 5.2 58, and Codex with GPT-6.3 Astra 55. Because the models differ, this does not say which program is better on its own.

## Effort

**Effort** is a setting for how long a model thinks before and while it acts. In Claude Code, `/effort` changes it, and `medium` is the [default for Sonnet 5.5 and Opus 5.5](https://code.claude.com/docs/en/model-config).

[Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) scores, with the time each task took:

| Effort | Sonnet 5.5 | Opus 5.5 |
|---|---|---|
| low | 26 in 2.5 min | 35 in 2.9 min |
| medium | 31 in 3.6 min | 48 in 6.8 min |
| high | 41 in 6.7 min | 52 in 9.0 min |
| xhigh | 50 in 14.0 min | 58 in 15.3 min |
| max | 55 in 31.1 min | 59 in 25.1 min |

On these tests Opus 5.5 at `low` beats Sonnet 5.5 at `medium` and finishes sooner. Opus tokens cost twice as much and these tests are not your code, so try both on real work.

## What I Use

**Claude** is my daily driver: **Sonnet 5.5 at medium effort**. My work runs long, and this has worked best for me. That is a personal preference, not a benchmark result.

If Claude is your daily driver too, the tests above point elsewhere for these jobs:

- **Images and video:** GPT-Image for pictures, Gemini Omni for video. Claude makes neither.
- **Video or audio as input:** Gemini.
- **Web front ends:** GPT-6.3 Astra is well ahead in people's votes.
- **Law and tax:** Gemini 4.

## Before You Decide

- **Try it on your own work.** Give two models the same real task and compare what you have to fix.
- **Check what happens to your data.** Each maker has its own rules for keeping and training on what you send.
- **Check the date.** A new model can change any row on this page.

## See Also

- [Artificial Analysis](https://artificialanalysis.ai/) - tests of knowledge, reasoning, office work and agents
- [Vals AI](https://www.vals.ai/benchmarks) - tests of coding, finance, law and tax
- [Arena](https://arena.ai/leaderboard/text) - rankings from people's votes
- Model pages: [Claude](https://platform.claude.com/docs/en/about-claude/models/overview), [OpenAI](https://developers.openai.com/api/docs/models), [Gemini](https://aistudio.google.com/docs/models), [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing), [Kimi](https://platform.kimi.ai), [Grok](https://docs.grok.com/docs/models)
- [Claude CLI](/ai/claude/) and [Antigravity CLI](/ai/gemini/), formerly Gemini CLI - how to use two of these agents
- [Prompt Engineering](/ai/prompt-engineering/) - getting more from whichever model you pick
