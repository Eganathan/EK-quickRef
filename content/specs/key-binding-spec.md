---
title: "Key Binding Spec"
description: "Which keyboard shortcuts people expect in each kind of place: text fields, email composers, documents, chat, spreadsheets, code editors and the browser. With rules for choosing, clashing and testing, and a checklist."
date: 2026-12-17
draft: true
weight: 10
spec_version: "0.1"
spec_status: "draft"
tags: ["keyboard", "shortcuts", "key-bindings", "editor", "accessibility", "spec"]
categories: ["specs"]
---

A guide to the **key bindings** (keyboard shortcuts) people already expect, by the kind of place they are in, and to choosing your own without breaking those habits. Look up a place in section 3, or check a whole app against the rules in section 4.

It **does not cover** moving around a page with Tab and the arrow keys, screen reader commands, games, or shortcuts that work across the whole operating system.

**How to use it.**

1. Find your place in section 3 and take its table as the starting list.
2. Make the decisions in section 2, and write your own list with the skeleton (section 6).
3. Test it against the rules (section 4) and the checklist (section 5).

**How to read this spec.**

- `Ctrl` is for Windows, Linux, ChromeOS and Android keyboards. `⌘` (Command) and `⌥` (Option) are for a Mac. Where a table has one column of keys, swap `Ctrl` for `⌘`.
- Every rule has an ID (`H-7`). IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown and this instruction:

> Check the key bindings of the app described below against this spec. Say which place in section 3 it is, then make a table of action, expected keys, what the app does today, and a verdict: matches, missing, clash (the keys do something else) or differs. Then list each rule you could not meet, with the reason. Do not guess what the app does today: read it from the code or ask.

## 1. The principles

| # | Principle | What it means here | Why it matters |
|---|---|---|---|
| HP1 | **Habit beats invention** | Use the keys people know from the same kind of place | Nobody reads a list of shortcuts before typing |
| HP2 | **The place decides** | The same keys may mean different things in an email and in a spreadsheet | A standard copied from the wrong place is still a surprise |
| HP3 | **A wrong action is worse than none** | Keys known for one action never do another | A missing shortcut is noticed. A wrong one changes the work |
| HP4 | **Do not take what is not yours** | Leave the browser, the system and assistive tools their keys | People cannot get out of a page that takes them |
| HP5 | **Shortcuts are extra** | Everything can be done without one | Phones, and many people, never use them |
| HP6 | **Show the keys** | The keys are written beside the action | That is how people learn them |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **The place** | The one table in section 3 closest to what people do there | Two tables, for an app with two clear areas, such as a message list and a composer |
| **The family to follow, when apps disagree** | The web family (section 3, "Where the big apps disagree") | The desktop office family, when people come straight from it and the app is not in a browser |
| **Redo** | Both: `Ctrl+Y` and `Ctrl+Shift+Z`; on a Mac `⌘+Shift+Z` | One of them, only if the other is needed for something in the same place |
| **Single-letter shortcuts** | None | Allowed in lists and viewers, with a switch to turn them off |
| **Changing the keys** | Fixed keys | Let people change them, when the app is used all day |
| **Extra shortcuts of your own** | None until people ask | A few, on keys that no table in section 3 uses for that place |

## 3. The expected keys, by place

Checked against the makers' own help pages on 17 December 2026 (see References). A dash means there is no common answer.

### Everywhere

These hold in every place below and are not repeated.

| Action | Ctrl keyboards | Mac |
|---|---|---|
| Copy, cut, paste | `Ctrl+C`, `Ctrl+X`, `Ctrl+V` | `⌘+C`, `⌘+X`, `⌘+V` |
| Paste without formatting | `Ctrl+Shift+V` | `⌘+Shift+V` |
| Undo | `Ctrl+Z` | `⌘+Z` |
| Redo | `Ctrl+Y`, also `Ctrl+Shift+Z` | `⌘+Shift+Z` |
| Select all | `Ctrl+A` | `⌘+A` |
| Find | `Ctrl+F` | `⌘+F` |
| Next and previous match | `Ctrl+G`, `Ctrl+Shift+G` | `⌘+G`, `⌘+Shift+G` |
| Save | `Ctrl+S` | `⌘+S` |
| Print | `Ctrl+P` | `⌘+P` |
| Close a menu or dialog | `Esc` | `Esc` |

### Any text with formatting

The shared core of email, documents and notes.

| Action | Ctrl keyboards | Mac |
|---|---|---|
| Bold, italic, underline | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` | `⌘+B`, `⌘+I`, `⌘+U` |
| Insert or edit a link | `Ctrl+K` | `⌘+K` |
| Numbered list | `Ctrl+Shift+7` | `⌘+Shift+7` |
| Bulleted list | `Ctrl+Shift+8` | `⌘+Shift+8` |
| Indent, outdent | `Ctrl+]`, `Ctrl+[` | `⌘+]`, `⌘+[` |
| Align left, centre, right | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` | `⌘+Shift+L`, `⌘+Shift+E`, `⌘+Shift+R` |
| Remove formatting | `Ctrl+\` | `⌘+\` |
| Strikethrough | `Alt+Shift+5` | `⌘+Shift+X` |

### Email composer

The formatting core, plus:

| Action | Keys | Note |
|---|---|---|
| Send | `Ctrl+Enter` | The same in Gmail and Outlook |
| Quote | `Ctrl+Shift+9` | |
| Add Cc, add Bcc | `Ctrl+Shift+C`, `Ctrl+Shift+B` | |
| Bigger, smaller text | `Ctrl+Shift++`, `Ctrl+Shift+-` | Gmail. Documents use other keys |

### Email list and reading

Gmail's single letters, which work only when no text field has focus and can be turned off.

| Action | Gmail | Outlook on Windows |
|---|---|---|
| New message | `C` | `Ctrl+N` |
| Reply, reply all | `R`, `A` | `Ctrl+R`, `Ctrl+Shift+R` |
| Forward | `F` | `Ctrl+F` |
| Delete | `#` | `Delete` |
| Archive | `E` | - |
| Next, previous conversation | `J`, `K` | - |
| Search | `/` | `Ctrl+E` or `F3` |
| Show all shortcuts | `?` | - |

### Document editor

The formatting core, plus:

| Action | Ctrl keyboards | Mac |
|---|---|---|
| Justify | `Ctrl+Shift+J` | `⌘+Shift+J` |
| Checklist | `Ctrl+Shift+9` | `⌘+Shift+9` |
| Heading 1 to 6 | `Ctrl+Alt+1` to `Ctrl+Alt+6` | `⌘+⌥+1` to `⌘+⌥+6` |
| Normal text | `Ctrl+Alt+0` | `⌘+⌥+0` |
| Bigger, smaller text | `Ctrl+Shift+.`, `Ctrl+Shift+,` | `⌘+Shift+.`, `⌘+Shift+,` |
| Superscript, subscript | `Ctrl+.`, `Ctrl+,` | `⌘+.`, `⌘+,` |
| Copy, paste formatting | `Ctrl+Alt+C`, `Ctrl+Alt+V` | `⌘+⌥+C`, `⌘+⌥+V` |
| Add a comment | `Ctrl+Alt+M` | `⌘+⌥+M` |
| Find and replace | `Ctrl+H` | `⌘+Shift+H` |

### Chat message box

Chat differs from documents in two ways: plain `Enter` usually sends, and `Ctrl+K` usually jumps to a conversation. These are Slack's.

| Action | Keys | Note |
|---|---|---|
| New line without sending | `Shift+Enter` | |
| Bold, italic | `Ctrl+B`, `Ctrl+I` | |
| Strikethrough | `Ctrl+Shift+X` | On every keyboard, unlike documents |
| Link on the selected text | `Ctrl+Shift+U` | Because `Ctrl+K` is taken |
| Numbered list, bulleted list, quote | `Ctrl+Shift+7`, `Ctrl+Shift+8`, `Ctrl+Shift+9` | |
| Code, code block | `Ctrl+Shift+C`, `Ctrl+Alt+Shift+C` | |
| Jump to a conversation | `Ctrl+K` | |

### Spreadsheet

| Action | Ctrl keyboards | Mac |
|---|---|---|
| Edit the cell | `F2` | `Ctrl+U` in Excel |
| Fill down, fill right | `Ctrl+D`, `Ctrl+R` | `⌘+D`, `⌘+R` |
| Fill the selected range | `Ctrl+Enter` | `⌘+Enter` |
| Select the column, the row | `Ctrl+Space`, `Shift+Space` | `Ctrl+Space`, `Shift+Space` |
| Insert the date, the time | `Ctrl+;`, `Ctrl+Shift+;` | `⌘+;`, `⌘+Shift+;` in Google Sheets |
| Find and replace | `Ctrl+H` | `⌘+Shift+H` |
| New sheet | `Shift+F11` | `Shift+F11` |
| Strikethrough | `Ctrl+5` in Excel, `Alt+Shift+5` in Google Sheets | `⌘+Shift+X` |

### Code editor

These are the defaults of VS Code.

| Action | Windows and Linux | Mac |
|---|---|---|
| Turn a line into a comment | `Ctrl+/` | `⌘+/` |
| Select the next match too | `Ctrl+D` | `⌘+D` |
| Move the line up, down | `Alt+Up`, `Alt+Down` | `⌥+Up`, `⌥+Down` |
| Open a file by name | `Ctrl+P` | `⌘+P` |
| Find and replace | `Ctrl+H` | `⌘+⌥+F` |
| Rename a symbol | `F2` | `F2` |
| Go to the definition | `F12` | `F12` |
| Open settings | `Ctrl+,` | `⌘+,` |
| Show or hide the sidebar | `Ctrl+B` | `⌘+B` |

### The browser around your page

What these keys do in Chrome before your page takes them.

| Action | Windows and Linux | Mac | May a page use it? |
|---|---|---|---|
| New tab, new window, close tab | `Ctrl+T`, `Ctrl+N`, `Ctrl+W` | `⌘+T`, `⌘+N`, `⌘+W` | No. The browser keeps them |
| Reopen a closed tab | `Ctrl+Shift+T` | `⌘+Shift+T` | No |
| Address bar | `Ctrl+L` | `⌘+L` | No |
| Reload | `Ctrl+R` | `⌘+R` | No |
| Zoom in, out, reset | `Ctrl++`, `Ctrl+-`, `Ctrl+0` | `⌘++`, `⌘+-`, `⌘+0` | No |
| Back, forward | `Alt+Left`, `Alt+Right` | `⌘+[`, `⌘+]` | Only a text editor, for indent |
| Bookmark the page | `Ctrl+D` | `⌘+D` | Only a spreadsheet or code editor |
| History | `Ctrl+H` | `⌘+Y` | Only for find and replace |
| Find in the page | `Ctrl+F` | `⌘+F` | Only if the app's own find does it better |
| Search from the address bar | `Ctrl+K` | - | Yes, for a link or a search |
| View the source | `Ctrl+U` | `⌘+⌥+U` | Yes, for underline in an editor |
| Save, print | `Ctrl+S`, `Ctrl+P` | `⌘+S`, `⌘+P` | Yes, for the same action on the app's own content |
| Developer tools | `Ctrl+Shift+J` | `⌘+⌥+I` | Only for justify in a document editor |

### Where the big apps disagree

The same action has two families of keys. Google Docs and Gmail made the web family, because a browser already uses `Ctrl+L`, `Ctrl+E` and `Ctrl+R`. Word made the desktop family.

| Action | Web family (Docs, Gmail) | Desktop family (Word on Windows) | The trap |
|---|---|---|---|
| Align left, centre, right | `Ctrl+Shift+L`, `E`, `R` | `Ctrl+L`, `E`, `R` | `Ctrl+R` reloads a web page |
| Justify | `Ctrl+Shift+J` | `Ctrl+J` | `Ctrl+J` opens downloads in Chrome |
| Bulleted list | `Ctrl+Shift+8` | `Ctrl+Shift+L` | `Ctrl+Shift+L` is align left on the web |
| Indent, outdent | `Ctrl+]`, `Ctrl+[` | `Ctrl+M`, `Ctrl+Shift+M` | `Ctrl+]` and `Ctrl+[` change the text size in Word |
| Remove formatting | `Ctrl+\` | `Ctrl+Space` | Docs accepts both |
| Superscript, subscript | `Ctrl+.`, `Ctrl+,` | `Ctrl+Shift++`, `Ctrl+Shift+-` | In Gmail the first pair moves between open chats |
| `Ctrl+Shift+9` | Quote in Gmail, checklist in Docs | - | It depends on the place, even inside one family |
| `Ctrl+D` | Bookmark (the browser's own) | Font window | Fill down in a spreadsheet, next match in a code editor |

## 4. The rules

**Choosing the keys**

- **H-1.** An app MUST name the place or places in section 3 that it follows, and where two areas follow different places, say which area follows which.
- **H-2.** An action that has keys in the table for its place, and that the app offers, MUST work with those keys.
- **H-3.** Keys in the table for a place MUST NOT do a different action there, even if the app does not offer the expected one.
- **H-4.** When the families disagree, an app MUST follow one family for all its formatting keys. It MAY also accept the other family's keys where they do not clash.
- **H-5.** A shortcut the app adds for itself SHOULD use `Ctrl+Shift` or `Alt+Shift` with a letter or digit, and MUST NOT be in the table for its place.

**Keyboards and languages**

- **H-6.** On a Mac, a shortcut written with `Ctrl` MUST use `⌘`, unless the table shows something else.
- **H-7.** Text in the app MUST show the keys of the keyboard in use: `⌘` on a Mac and `Ctrl` elsewhere.
- **H-8.** Letters MUST be matched by the character typed, and the digits used with Shift by the key's position, because Shift and a digit type different characters on different keyboards.
- **H-9.** A shortcut MUST NOT use `Ctrl+Alt` with a key that types a character on the keyboards the app supports. On Windows, `Ctrl+Alt` is the same as AltGr.

**Staying out of the way**

- **H-10.** A web page MUST NOT use the keys marked "No" in the browser table.
- **H-11.** A web page that takes another browser key MUST do so only while the part that needs it has focus, and MUST leave it to the browser everywhere else.
- **H-12.** A shortcut MUST NOT use Caps Lock, Insert or Scroll Lock as a modifier, or `Ctrl+Option` on a Mac. Screen readers use them.
- **H-13.** A shortcut MUST NOT run while an input method is composing a character, as when typing Japanese or Chinese.
- **H-14.** A shortcut of a single letter, digit or symbol MUST be ignored while a text field has focus, and MUST have a way to turn it off or change it.

**Being found**

- **H-15.** Every action with a shortcut MUST also be possible without it.
- **H-16.** The keys MUST be shown beside the action, in its menu item or its tooltip.
- **H-17.** An app with more than ten shortcuts of its own SHOULD list them all in one window, opened with `Ctrl+/`, or with `?` where single letters are allowed.

**Feedback and change**

- **H-18.** A shortcut for an action that is not possible now MUST do nothing to the content, and SHOULD say why.
- **H-19.** A shortcut that changes content MUST be undone by one undo.
- **H-20.** When keys are moved to another action, the change MUST be announced in the app's release notes.

**Keeping it true**

- **H-21.** The key bindings MUST be kept in one list in the code, which the handler, the tooltips and the help window all read.
- **H-22.** A test MUST fail when two actions in the same place have the same keys.

## 5. Conformance checklist

Test an app against these. An unticked box is a gap, not necessarily a failure: write down why.

- [ ] C-01 The place (or places) from section 3 is named
- [ ] C-02 Every action the app offers has the expected keys for its place
- [ ] C-03 No expected keys do something else
- [ ] C-04 One family is followed throughout
- [ ] C-05 The app's own shortcuts are not in the table for its place
- [ ] C-06 It was tried on a Mac and on a `Ctrl` keyboard, and the text shows the right keys on each
- [ ] C-07 It was tried on a keyboard layout that is not US English
- [ ] C-08 New tab, close tab, reload, zoom and the address bar still work in every part of the page
- [ ] C-09 Browser keys the app takes go back to the browser when its editor loses focus
- [ ] C-10 No screen reader modifier is used
- [ ] C-11 Typing with an input method sets off no shortcut
- [ ] C-12 Single-letter shortcuts are off in text fields and can be turned off completely
- [ ] C-13 Every action works without its shortcut, and its keys are shown beside it
- [ ] C-14 All the shortcuts are listed in one window, if there are more than ten
- [ ] C-15 A shortcut that cannot run now changes nothing, and one undo reverses one that did
- [ ] C-16 Moved keys are in the release notes
- [ ] C-17 The keys live in one list, and a test finds two actions with the same keys

## 6. The skeleton: your own key bindings

Copy this into your project and fill it in.

```text
KEY BINDINGS FOR: <app>        Version:        Date:

1. DECISIONS
Place or places (which area follows which):
Family:                        web / desktop
Redo:
Single-letter shortcuts:       none / where, and how to turn them off
Changing the keys:             fixed / people can change them
Browser keys we take, and why:
Keyboard layouts tried:

2. THE LIST
| Action | Expected (Ctrl) | Expected (Mac) | Today | Verdict | Fix |
Verdict: matches, missing, clash (the keys do something else), differs (other keys do this)

3. OUR OWN SHORTCUTS
| Action | Keys | Why it needs one |

4. RULES NOT MET
| Rule | Why |
```

## 7. Appendix B: plain meanings

- **Key binding:** the link between some keys and the action they run. "Shortcut" means the same here.
- **Modifier:** a key held down with another one: Ctrl, Shift, Alt, ⌘, ⌥.
- **Place:** one part of an app where people do one kind of work, such as a composer or a message list.
- **Family:** a set of keys that came from one group of apps and belongs together.
- **Focus:** the part of the screen that receives what you type.
- **AltGr:** the right-hand Alt key on many non-US keyboards, used to type extra characters such as `@` or `€`.
- **Input method:** software that turns several key presses into one character, for languages with more characters than keys.
- **Screen reader:** software that reads the screen aloud and is controlled by its own keys.

## 8. Appendix C: a worked example

An invented email composer that runs in a browser, checked with the skeleton.

| Action | Expected | Today | Verdict | Fix |
|---|---|---|---|---|
| Bold, italic, underline | `Ctrl+B`, `I`, `U` | The same | Matches | |
| Numbered list | `Ctrl+Shift+7` | That is strikethrough; numbered is on `9` | Clash | Move numbered to `7` |
| Quote | `Ctrl+Shift+9` | That is numbered list; quote has no keys | Clash | Free `9`, then give it to quote |
| Strikethrough | `Alt+Shift+5`, `⌘+Shift+X` | `Ctrl+Shift+X` everywhere | Differs | Add `Alt+Shift+5`; keep the old keys too |
| Nothing (the browser bookmarks the page) | `Ctrl+D` | Turns on a code style | Clash | Give it back to the browser |

**What the dry run found.** The fixes depend on each other: strikethrough has to leave `7` before numbered list can take it, and numbered list has to leave `9` before quote can. Two lessons went into the rules: moving keys people use must be announced (H-20), and a test should catch two actions on the same keys (H-22). The last row is why H-3 covers more than formatting: `Ctrl+D` has no meaning in a composer, so it belongs to the browser (H-11).

## 9. References

The tables come from these pages, read on 17 December 2026. The makers change them, so check again before relying on one.

- **Google Docs** https://support.google.com/docs/answer/179738, **Google Sheets** https://support.google.com/docs/answer/181110 and **Gmail** https://support.google.com/mail/answer/6594
- **Word** https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2, **Excel** https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f and **Outlook** https://support.microsoft.com/en-us/office/keyboard-shortcuts-for-outlook-3cdeb221-7ae5-4c1d-8c1d-9e63216c1efd
- **Slack** https://slack.com/help/articles/201374536-Slack-keyboard-shortcuts
- **VS Code** https://code.visualstudio.com/docs/reference/default-keybindings
- **Chrome** https://support.google.com/chrome/answer/157179 and **Mac** https://support.apple.com/en-us/102650
- **W3C, Developing a Keyboard Interface**: avoiding the keys of the system, the browser and assistive tools (H-10 to H-12, H-15). https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
- **WCAG 2.2, Character Key Shortcuts**: single-letter shortcuts (H-14). https://www.w3.org/TR/WCAG22/#character-key-shortcuts

There is no formal standard for most of these keys: the tables record what widely used apps do. H-14 asks for more than WCAG does, which also accepts a shortcut that works only while its own part has focus.

<!-- LATER: (1) which browser keys a page can really take, tried in Chrome, Safari and Firefox (the "May a page use it?" column is advice, not a test result); (2) Firefox and Safari columns; (3) presentation, design and file manager tables; (4) Outlook on the web and new Outlook beside classic; (5) Android and ChromeOS differences; (6) a dry run on a real app before calling this stable. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-17 | First draft. Tables for nine places and the points where the big apps disagree, taken from the makers' help pages. 6 principles, 22 rules, a 17-item checklist and a skeleton. |
