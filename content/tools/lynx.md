---
title: "Lynx"
date: 2026-12-07T00:00:00Z
draft: false
description: "Lynx, the text-mode web browser: browse pages from the terminal, move with the keyboard, and dump a page to text for scripts."
categories: ["tools"]
tags: ["lynx", "browser", "terminal", "cli", "web", "text"]
---

## Overview

Lynx is a web browser that runs inside the terminal. It shows pages as plain text, has no images and does not run JavaScript, and you drive it with the keyboard. It is small, works over SSH, and its `-dump` option turns any page into text that other commands can read.

Use it to read documentation without leaving the terminal, to check what a page looks like without styling or scripts, and to fetch a page as text in a script.

## Installation

```bash
# macOS (Homebrew)
brew install lynx

# Debian and Ubuntu
sudo apt install lynx

# Fedora
sudo dnf install lynx

# Check it works
lynx -version
```

## Start

```bash
# Open a page
lynx https://example.com

# Open a local HTML file
lynx page.html

# Open your start page (set by lynx.cfg or -homepage), then press g to type an address
lynx
```

## Moving Around

| Key | What it does |
|---|---|
| Down arrow, Up arrow | Highlight the next or previous link |
| Right arrow, Enter | Follow the highlighted link |
| Left arrow | Go back to the previous page |
| Space, `+`, Page Down | Scroll down one page |
| `b`, `-`, Page Up | Scroll up one page |
| Ctrl-A | First page of the document (Home) |
| Ctrl-E | Last page of the document (End) |
| `)` and `(` | Forward and back half a page |
| Ctrl-N and Ctrl-P | Forward and back two lines |
| `^` and `$` | First and last link on the current line |
| `<` and `>` | Previous and next link in the current column |

## Going to a Page

| Key | What it does |
|---|---|
| `g` | Go to an address you type (a URL or a file) |
| `G` | Edit the current page's address, then go to it |
| `E` | Edit the highlighted link's address, then go to it |
| `m` | Back to the main screen (the home page) |
| `j` | Run a jump operation (shortcuts set up in a jump file) |
| Backspace | Show the History page |
| `V` | Show the Visited Links page |

### Follow a Link by Number

Start Lynx with `-number_links` and every link gets a number in square brackets. Type the number to jump to that link.

```bash
lynx -number_links https://example.com
```

```text
12<Enter>     follow link 12
12g           select link 12 without following it (it pages to it if needed)
3p            go to page 3 of the document
```

## Searching

| Key | What it does |
|---|---|
| `/` | Search for text in the current page |
| `n` | Next match |
| `N` | Previous match |
| `s` | Enter a search string for an external search |

## Looking at a Page

| Key | What it does |
|---|---|
| `l` | List the links (references) in the page |
| `=` | Show information about the page and the highlighted link |
| `\` | Switch between the rendered page and its HTML source |
| `\|` | Turn line wrapping on or off (with it off, `{` and `}` shift the screen left and right) |
| Ctrl-R | Reload the page |
| Ctrl-L | Redraw the screen |
| `]` | Send a HEAD request for the page or the highlighted link (shows its headers) |

## Bookmarks, Saving and Printing

| Key | What it does |
|---|---|
| `a` | Add the current link to your bookmark file |
| `v` | View your bookmark file |
| `d` | Download the highlighted link |
| `p` | Print to a file, mail or printer |

## Options and Help

| Key | What it does |
|---|---|
| `o` | Open the options menu (settings are saved in `~/.lynxrc`) |
| `?` or `h` | Help |
| `k` | List the current key mappings |
| `q` | Quit |
| `Q` | Quick quit |
| `!` | Run your shell (leave it to come back) |

## Dump a Page to Text

`-dump` writes the formatted page to standard output and exits. It is the part of Lynx that scripts use most.

```bash
# The page as text, with a numbered list of its links at the end
lynx -dump https://example.com

# The same without the list of links
lynx -dump -nolist https://example.com

# Wider lines (the default is 80 columns)
lynx -dump -width=120 https://example.com

# The HTML source instead of the text
lynx -source https://example.com > page.html

# Read it in a pager, or search it
lynx -dump -nolist https://example.com | less
lynx -dump -nolist https://example.com | grep -i "keyword"

# Show the links inline with the text instead of a list at the end
lynx -dump -list_inline https://example.com

# Read HTML from standard input
curl -s https://example.com | lynx -dump -stdin -force_html -nolist
```

## Get the Links

```bash
# Only the numbered list of links, without the page text
lynx -dump -listonly https://example.com

# The same without repeated links
lynx -dump -listonly -unique_urls https://example.com

# Just the addresses, one per line
lynx -dump -listonly -unique_urls https://example.com | awk '/^ *[0-9]+\./ {print $2}'
```

## Headers and Status

```bash
# The response headers; the first line is the status
lynx -dump -mime_header https://example.com | sed '/^[[:space:]]*$/q'

# A HEAD request: add -dump, or Lynx opens its screen and waits for keys
lynx -dump -head http://example.com
```

## Search, Forms and Scripts

```bash
# Search the web from the terminal (DuckDuckGo Lite works in Lynx)
lynx "https://lite.duckduckgo.com/lite/?q=text+browser"

# Send a form: the data comes from standard input and ends with a line that starts with ---
printf 'q=lynx&lang=en\n---\n' | lynx -dump -nolist -post_data https://httpbin.org/post

# Send a different User-Agent
lynx -dump -nolist -useragent="Lynx/2.9.3 my-test" https://httpbin.org/user-agent
```

## Command-Line Options

### Display

- `-nocolor` - Turn colour off, whatever the terminal supports
- `-vikeys` - Use vi-style movement keys
- `-number_links` - Number every link
- `-number_fields` - Number form fields as well as links
- `-display_charset=NAME` - Character set for the screen, for example `utf-8`
- `-width=NUMBER` - Columns for formatting a dump (default 80)
- `-justify` - Justify the text
- `-nomargins` - No left and right margins in the default style
- `-show_cursor` - Put the cursor at the start of the highlighted link
- `-lss=FILE` - Colour and style file (default `lynx.lss`)

### Cookies and Identity

- `-accept_all_cookies` - Accept every cookie without asking
- `-cookies` - Switch cookie handling on or off
- `-cookie_file=FILE` - Where to read cookies from (default `~/.lynx_cookies`)
- `-useragent=STRING` - Send a different User-Agent (Lynx warns if it does not contain "Lynx")
- `-auth=ID:PW` - Log in to a protected page; protect any script file that holds the password

### Input and Output

- `-dump` - Print the formatted page and exit
- `-source` - Print the HTML source and exit
- `-nolist` - No list of links at the end of a dump
- `-listonly` - With `-dump`, only the list of links
- `-list_inline` - With `-dump`, show links inline with the text
- `-unique_urls` - With `-listonly`, leave out repeated links
- `-head` - Send a HEAD request (use it with `-dump`)
- `-mime_header` - Print the response headers, then the source
- `-stdin` - Read the page from standard input
- `-force_html` - Treat the first document as HTML
- `-post_data` - Read form data from standard input (ends at a line starting with `---`) and POST it
- `-reload` - Flush the cache on a proxy (first page only)

### Setup and Safety

- `-cfg=FILE` - Use another configuration file instead of `lynx.cfg`
- `-homepage=URL` - Set the home page (used for `m`)
- `-cmd_script=FILE` - Read keystrokes from a file
- `-localhost` - Only allow addresses on this machine
- `-ftp` - Turn FTP access off
- `-anonymous` - Apply the restrictions for an anonymous account
- `-trace` - Write a trace log (`Lynx.trace` in your home directory)
- `-version` - Show the version; `-help` lists every option

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| A page is empty or says it needs JavaScript | Lynx does not run JavaScript | Look for a plain HTML version, or use a browser with a screen |
| No images | Lynx is text only | Use `l` to list links, including image links |
| Colours are hard to read | Your terminal's colours | Start with `-nocolor` |
| Cookie prompts on every page | Lynx asks before accepting cookies | Use `-accept_all_cookies` for the session |
| Dump lines wrap in the wrong place | The default width is 80 columns | Use `-width=NUMBER` |
| A script prints the link list too | `-dump` adds the list of links | Add `-nolist` |
| Strange characters such as `�` instead of `·` or quotes | Lynx is not using UTF-8 for the screen | Start with `-display_charset=utf-8`, or set the display character set in `o` |
| `lynx -head URL` seems to hang | `-head` only sets the request type; Lynx still opens its screen | Add `-dump`: `lynx -dump -head URL` |
| The page text is the HTML source | You pressed `\` | Press `\` again |
| Keys behave oddly | A terminal or multiplexer is capturing them | Press `k` to see the key mappings, or use `-vikeys` |

## Quick Reference

| Task | Command or key |
|---|---|
| Open a page | `lynx URL` |
| Page as text | `lynx -dump -nolist URL` |
| HTML source | `lynx -source URL` |
| Headers | `lynx -dump -mime_header URL` |
| Links only | `lynx -dump -listonly -unique_urls URL` |
| Numbered links | `lynx -number_links URL` |
| Follow, back | Right arrow or Enter, Left arrow |
| Go to an address | `g` |
| Search, next | `/`, then `n` |
| List links | `l` |
| Bookmark this link | `a` |
| Options | `o` |
| Quit | `q` (or `Q` for a quick quit) |

## See Also

- [Lynx Users Guide](https://lynx.invisible-island.net/lynx_help/Lynx_users_guide.html) - The full options and key reference
- [Help on Lynx keystroke commands](https://lynx.invisible-island.net/lynx_help/keystrokes/keystroke_help.html) - Every default key
- [Lynx home page](https://lynx.invisible-island.net/) - Downloads and news
- [Curl](/tools/curl/) - Fetch a page or call an API from the terminal
- [Grep](/tools/grep/) - Search the text that `lynx -dump` prints
