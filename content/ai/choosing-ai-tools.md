---
title: "Choosing an AI Tool and Model"
date: 2026-12-14T00:00:00Z
draft: false
description: "Which AI coding tool and model to use for what, with prices, independent benchmark scores and charts. Checked 14 December 2026."
categories: ["ai"]
tags: ["ai", "llm", "coding-agents", "comparison", "claude", "gpt"]
---

## Overview

This page helps you pick an AI **model** (the thing that thinks, such as Claude Sonnet 5.5) and a **coding agent** (the program that lets a model read and change your files, such as Claude Code). The two are separate choices.

Figures were checked on **14 December 2026**. Models and prices change about monthly, so open the linked sources before you spend money.

## The Short Answer

No model wins at everything. The scores below are close at the top, so price and the plan you already pay for often decide.

| If you want | Start with | Why |
|---|---|---|
| The strongest result on terminal coding tasks | GPT-6.3 Astra | First on Terminal-Bench 4.1: 71.7%, at $5.53 a test |
| The highest general intelligence score | Claude Fable 5.2 | 65 on the Artificial Analysis index, one point above Astra, at about four times the cost per task |
| The most for your money | GPT-6.2 Sol | Scores 57 for about $1 a task |
| To start for free | Antigravity (Gemini 4 Hydrogen) or Codex (GPT-6 Luna) | Both have a free tier |
| Thousands of small jobs through an API | GPT-6 Luna or Claude Haiku 5.5 | $0.10 in and $0.50 out per million tokens |
| Open weights you can host yourself | Kimi K3.1 Pro | 64.1% on Terminal-Bench 4.1, level with much dearer closed models |

"Coding" and "scripting" are not separate skills in any of the tests used here. For short scripts, a cheaper model is usually enough.

## Coding Agents

No independent test compares these programs while holding the model the same, so this table compares what you get, not which is cleverer.

| Agent | Models | Free use | Cheapest paid | Good | Watch out |
|---|---|---|---|---|---|
| [Claude Code](https://claude.com/pricing) | Claude | No | Pro, $20 a month ($17 billed yearly) | Fine control of effort; terminal and editor | No free tier |
| [Codex](https://learn.chatgpt.com/docs/pricing) | GPT | Yes: GPT-6 Luna | Go $8 (Luna), Plus $20 (top models) | Publishes its message limits | Plus allows 18 to 150 messages per 5 hours on GPT-6.3 Astra |
| [Antigravity](https://antigravity.google/docs/plans) | Gemini, partner models on paid plans | Yes: Gemini 4 Hydrogen | Google AI Pro, about $20 | A generous way to start | Limits depend on capacity and are not given as numbers |
| [GitHub Copilot](https://github.com/features/copilot/plans) | Several makers | Yes: 2,000 completions a month | Pro, $10 ($15 of credits) | Models from several makers for little money; inside GitHub | Opus models need Pro+ at $39; chat and agent work use up credits |
| [Grok Build](https://grok.com/pricing) | Grok; others billed separately | Limited | Grok Plus, $8 | An editor with agents | This is Cursor, [renamed on 30 November 2026](https://en.wikipedia.org/wiki/Cursor_(company)), with new plans |

Heavy use usually means a $100 or $200 plan (Claude Max or Ultra, ChatGPT Pro, Google AI Ultra, Copilot Max).

## Models, Side by Side

**Price** is per million tokens (input / output); a token is about three quarters of an English word. **Intelligence** is the [Artificial Analysis index](https://artificialanalysis.ai/leaderboards/models) at each model's highest effort. **Terminal coding** is [Terminal-Bench 4.1](https://www.vals.ai/benchmarks/terminal-bench-4-1) as run by Vals AI, with the same simple agent for every model. A dash means the model was not listed.

| Model | Price | Intelligence | Terminal coding | Cost per test | Cost per task |
|---|---|---|---|---|---|
| Claude Fable 5.2 | $8 / $40 | 65 | 66.2% | $14.56 | $26.54 |
| GPT-6.3 Astra | $8 / $40 | 64 | 71.7% | $5.53 | $6.13 |
| Gemini 4 Neon | $3 / $15 | 62 | 63.6% | $6.42 | $6.44 |
| Gemini 4 Carbon | $4 / $20 | 60 | 64.1% | $7.45 | $7.76 |
| Claude Opus 5.5 | $4 / $20 | 59 | 62.1% | $13.48 | $10.04 |
| GPT-6.2 Sol | $2 / $10 | 57 | 58.1% | $1.13 | $1.01 |
| Claude Sonnet 5.5 | $2 / $10 | 55 | 63.6% | $10.75 | $10.02 |
| Gemini 4 Hydrogen | $1.50 / $7.50 | 54 | 53.5% | $7.56 | $3.16 |
| GPT-6.1 Terra | $1 / $5 | 51 | 51.0% | $2.16 | $0.96 |
| Kimi K3.1 Pro | $2 / $10 (third-party figure) | 47 | 64.1% | $4.57 | $3.68 |
| Claude Haiku 5.5 | $0.10 / $0.50 | 37 | 35.9% | $3.12 | $1.87 |
| DeepSeek V4.1 Flash | $0.30 / $1.20 | 32 | 30.3% | $0.54 | $0.60 |
| GPT-6 Luna | $0.10 / $0.50 | - | - | - | - |

Cost per test comes from Vals AI and cost per task from Artificial Analysis. Each is what that site spent to run its own benchmark.

**A low price per token does not mean a low cost per job.** At the highest effort, Sonnet 5.5 cost about the same per task as Opus 5.5 ($10.02 and $10.04), although its tokens cost half as much. It used more of them.

Some prices have conditions:

- **GPT models:** prompts over 272,000 tokens cost more.
- **Claude Haiku 5.5:** prompts over 100,000 tokens cost $0.50 / $2.50.
- **DeepSeek:** the price shown is the peak rate; [off-peak is half](https://api-docs.deepseek.com/quick_start/pricing).
- **Gemini 3.8 Flash** (not in the table): $0.75 / $3.75 with a free tier, rising to $1.50 / $7.50 on 1 January 2027.

## Charts

The same figures, drawn with [tools.eknath.dev](https://tools.eknath.dev/).

{{< tool name="bar-chart" title="Intelligence index (higher is better)" >}}
Claude Fable 5.2=65
GPT-6.3 Astra=64
Gemini 4 Neon=62
Gemini 4 Carbon=60
Claude Opus 5.5=59
GPT-6.2 Sol=57
Claude Sonnet 5.5=55
Gemini 4 Hydrogen=54
GPT-6.1 Terra=51
Kimi K3.1 Pro=47
Claude Haiku 5.5=37
DeepSeek V4.1 Flash=32
{{< /tool >}}

{{< tool name="bar-chart" title="Cost per Terminal-Bench test, in US dollars (lower is better)" >}}
Claude Fable 5.2=14.56
Claude Opus 5.5=13.48
Claude Sonnet 5.5=10.75
Gemini 4 Hydrogen=7.56
Gemini 4 Carbon=7.45
Gemini 4 Neon=6.42
GPT-6.3 Astra=5.53
Kimi K3.1 Pro=4.57
Claude Haiku 5.5=3.12
GPT-6.1 Terra=2.16
GPT-6.2 Sol=1.13
DeepSeek V4.1 Flash=0.54
{{< /tool >}}

### Weigh It Yourself

The matrix below ranks nine models on three things. Each score is out of 100, scaled from the table: quality is the intelligence index, and cost and time are the Artificial Analysis figures per task, where lower is better. Change the weights to match what you care about. All three assume the highest effort.

{{< tool name="decision-matrix" title="Pick a model by what matters to you" scale="100" criteria="Quality 5, -Cost 3, -Time 2" >}}
Claude Fable 5.2: 100, 100, 100
GPT-6.3 Astra: 98, 23, 29
Gemini 4 Neon: 95, 24, 49
Gemini 4 Carbon: 92, 29, 61
Claude Opus 5.5: 91, 38, 59
GPT-6.2 Sol: 88, 4, 24
Claude Sonnet 5.5: 85, 38, 74
Gemini 4 Hydrogen: 83, 12, 31
Kimi K3.1 Pro: 72, 14, 100
{{< /tool >}}

## Effort

**Effort** is a setting for how long a model thinks before and while it acts. More effort gives better answers, takes longer and uses more tokens. In Claude Code, `/effort` changes it, and `medium` is the [default for Sonnet 5.5 and Opus 5.5](https://code.claude.com/docs/en/model-config).

Scores from Artificial Analysis, with the time each task took:

| Effort | Sonnet 5.5 | Opus 5.5 |
|---|---|---|
| low | 26 in 2.5 min | 35 in 2.9 min |
| medium | 31 in 3.6 min | 48 in 6.8 min |
| high | 41 in 6.7 min | 52 in 9.0 min |
| xhigh | 50 in 14.0 min | 58 in 15.3 min |
| max | 55 in 31.1 min | 59 in 25.1 min |

{{< tool name="line-chart" title="Intelligence index by effort level" >}}
Effort | Sonnet 5.5 | Opus 5.5
low | 26 | 35
medium | 31 | 48
high | 41 | 52
xhigh | 50 | 58
max | 55 | 59
{{< /tool >}}

On these tests Opus 5.5 gets more done in the same time: at `low` it beats Sonnet 5.5 at `medium`, and finishes sooner. Sonnet's tokens cost half as much, which matters on a plan with limits. The tests are not your code, and cost per task is not published below `max`, so try both on real work.

### What I Use

I use **Claude Sonnet 5.5 at medium effort**. My work runs long, and this has worked best for me. That is a personal preference, not a benchmark result.

## Before You Decide

- **Try it on your own work.** Give two models the same real task and compare what you have to fix.
- **Check what happens to your data.** Each maker has its own rules for keeping and training on what you send.
- **Count the whole cost.** A cheaper model that needs two attempts is not cheaper.

## How This Was Put Together

Plan and token prices come from each maker's own pages, linked above and listed below, with two exceptions: the Kimi price and Google's $20 figure come from third-party reports. Scores come from two independent testers. Benchmark names and model names move quickly; if a row here disagrees with its source, the source is right.

## See Also

- [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) - token prices for Claude models
- [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) - token prices for GPT models
- [Gemini API pricing](https://aistudio.google.com/docs/pricing) - token prices and free tiers for Gemini
- [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing) - peak and off-peak rates
- [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) - the intelligence index, cost and speed
- [Terminal-Bench 4.1 on Vals AI](https://www.vals.ai/benchmarks/terminal-bench-4-1) - the terminal coding scores
- [Claude CLI](/ai/claude/) and [Gemini CLI](/ai/gemini/) - how to use two of these agents
- [Prompt Engineering](/ai/prompt-engineering/) - getting more from whichever model you pick
