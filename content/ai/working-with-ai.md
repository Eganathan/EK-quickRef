---
title: "Working with AI: 7 Durable Skills"
date: 2026-12-07T00:00:00Z
draft: false
description: "Seven habits for working with AI that outlast any one tool: know it, ask sharper questions, collaborate, verify, synthesize, make the calls, and keep what is yours."
categories: ["ai"]
tags: ["ai", "skills", "prompting", "verification", "judgment", "learning"]
---

## Overview

Tools change every month. These seven habits do not. They come from Bri Kopecki's IBM Technology video [7 AI Skills You Actually Need](/trove/ibm-7-ai-skills-you-actually-need/). The templates, phrases and checklists below are my own practical additions, not from the video.

| # | Skill | One line |
|---|---|---|
| 1 | Know what it is | Understand what models do, not what the marketing says |
| 2 | Ask sharper questions | Give context, constraints and a definition of done |
| 3 | Collaborate | Go back and forth; do not stop at the first answer |
| 4 | Verify | Check the claims that carry weight before you trust them |
| 5 | Synthesize | Compare AI, other people and your own experience |
| 6 | Make the calls | When it is a trade-off, you decide |
| 7 | Keep what is yours | Do not hand off taste, ethics, presence, trust or accountability |

For prompt techniques see [Prompt Engineering](/ai/prompt-engineering/). For working with coding agents see [Managing AI Agents](/ai/managing-ai-agents/).

## 1. Build Real AI Literacy

Know what a model actually does, where it is strong, where it is weak and how reliable it is. Keep learning: read the documentation and the release notes, not only the headlines.

```text
Before I rely on a tool, can I answer:
- What is it good at, and what does it get wrong?
- What data does it see, and where does mine go?
- How would I know when it is wrong?
```

## 2. Ask AI Sharper Questions

Treat the model like a smart stranger. It knows a lot and nothing about you, your project or what "good" means to you. A vague prompt gets a vague answer.

```text
Context:      who I am, what this is for, what I have already tried
Task:         what I want, in one sentence
Constraints:  length, format, tools, things to avoid
Done when:    how I will know the answer is good enough
```

## 3. Collaborate with AI, Don't Just Query It

Treat it as a back-and-forth. The first answer is a draft. Push back, ask for critique, and stay alert for mistakes.

```text
Critique this draft as a skeptical reviewer.
What is the strongest argument against this?
What did you assume that I did not tell you?
Give me three different approaches and the cost of each.
```

## 4. Verify AI Outputs Before You Trust Them

A model can be confidently wrong. Check the claims that the answer stands on: numbers, names, dates and quotes. Open the cited sources yourself. For high-stakes work, check through a second channel.

| Check | How |
|---|---|
| Numbers | Recalculate, or find the source figure |
| Names and dates | Look them up somewhere independent |
| Quotes | Find the original text |
| Citations | Open the link; confirm it says what the answer says |
| High stakes | Ask a person, or use a second tool or source |

## 5. Synthesize AI, Human and Expert Knowledge

Do not take one answer as the answer. Gather several AI responses, other people's views and your own experience. Pay most attention to where they disagree, then decide yourself.

| Source | What it gives you | Watch for |
|---|---|---|
| AI answers (more than one) | Breadth, fast options | They can share the same blind spot |
| People who know the area | Context and consequences | Their own bias |
| Your own experience | What actually happened to you | It may be out of date |

## 6. Make the Judgment Calls AI Can't Make

When there is no objectively right answer and only trade-offs remain, use AI to lay out the options and what each costs. Then step away and decide. Do not let a model pretend to weigh things for you.

```text
1. Ask AI for the options and the trade-off of each.
2. Write down what matters most to you here, and why.
3. Step away from the model.
4. Decide, and write the decision and the reason down.
```

## 7. Know What Not to Delegate to AI

Keep the deeply human parts in your own hands, or you automate yourself out of the room.

| Keep (yours) | Share (with AI) | Hand off |
|---|---|---|
| Taste: what is good enough | Options and drafts | Formatting and boilerplate |
| Ethics: what is right | Research and summaries | Repeating, mechanical work |
| Presence and trust: showing up for people | Critique and counter-arguments | First versions you will review |
| Accountability: your name is on it | Checking for errors | |

## Quick Reference

| Skill | Ask yourself |
|---|---|
| 1 Literacy | Do I know what this tool can and cannot do? |
| 2 Sharper questions | Did I give context, constraints and a definition of done? |
| 3 Collaborate | Have I pushed back at least once? |
| 4 Verify | Which claims is this answer standing on, and did I check them? |
| 5 Synthesize | Where do the sources disagree? |
| 6 Judgment | Is this a trade-off? Then it is my decision. |
| 7 Keep what is yours | Would I be comfortable with my name on this? |

## See Also

- [7 AI Skills You Actually Need](/trove/ibm-7-ai-skills-you-actually-need/) - The IBM Technology video these skills come from
- [Prompt Engineering](/ai/prompt-engineering/) - Techniques and patterns for writing prompts
- [Managing AI Agents](/ai/managing-ai-agents/) - Persistent guidance for coding agents
