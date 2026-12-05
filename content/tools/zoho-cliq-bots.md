---
title: "Zoho Cliq Bots"
date: 2026-12-05T00:00:00Z
draft: false
description: "Build Zoho Cliq integrations fast: bot handlers, connections, incoming webhooks, webhook tokens, message actions, Deluge recipes and gotchas."
categories: ["tools"]
tags: ["zoho", "cliq", "bot", "deluge", "webhook", "integration", "automation"]
---

## Overview

Zoho Cliq lets you extend chat with **bots**, **message actions**, **webhooks** and **connections**, all scripted in **Deluge** inside the Cliq console (Bots & Tools). This page is a build-fast cookbook: which piece to use, the variables each handler receives, copy-paste snippets, and the gotchas that cost hours.

Items marked *tested* were verified by building a real bot integration (messages in a channel turned into threads, queued work and status replies). Items marked *docs* come from Zoho's documentation and were not exercised there.

> Hosts differ per data centre: `cliq.zoho.com`, `cliq.zoho.in`, `cliq.zoho.eu`, `cliq.zoho.com.au`. Snippets below use `cliq.zoho.in`; swap in yours.

## Need It Now? Jump To

| I need to... | Go to |
|---|---|
| Decide bot vs message action vs connection | [When to Use What](#when-to-use-what) |
| Post into Cliq from a script or CI | [Copy-Paste Kit: post from a shell](#1-post-from-a-shell-script) |
| See what a handler actually receives | [Copy-Paste Kit: echo handler](#2-echo-handler-learn-the-payload) |
| Add commands to a bot | [Copy-Paste Kit: mention router](#3-mention-command-router) |
| One-click action on a message | [Copy-Paste Kit: message action](#4-message-action-start-a-thread-and-call-out) |
| Read or write threads from Deluge | [Reading and writing threads](#reading-and-writing-threads-tested-endpoints) |
| Official docs | [Public Docs and Links](#public-docs-and-links) |

## Which Piece Do I Need?

| I want to... | Use | Triggered by |
|---|---|---|
| Let a person start something with one click on a message | **Message action** | Click on a message |
| Let a person command the bot by typing | **Mention handler** (`@bot do-this`) | A mention in a channel, thread or chat |
| Let an outside system (script, CI, cron, another SaaS) post into Cliq | **Incoming Webhook handler** + **webhook token** | HTTP POST to the bot's URL |
| Greet people | **Welcome handler** | User subscribes or reopens the bot |
| React to every message in a chat the bot is in | **Participation handler** | A message by a person (see limits) |
| Let Cliq code read or write Cliq itself (threads, history, posting) | **Connection** (Deluge connection to Cliq) | Used from any handler |
| Let Cliq call an external API | `invokeurl` (with or without a connection) | Any handler |
| Post a plain notification with no logic | A channel or bot incoming webhook, no handler code | HTTP POST |

Rule of thumb: **inbound to Cliq = webhook + token; click or type in Cliq = message action or mention; Cliq calling out = `invokeurl`; Cliq calling Cliq or another OAuth service = connection.**

## When to Use What

### Bot

A bot is the **identity and container**: it owns the handlers (mention, welcome, participation, incoming webhook) and the incoming URL.

Use a bot when:
- Something should talk **as a named participant** (`@mybuddy`) in channels, threads or 1:1 chat.
- An outside system must post into Cliq (the bot's incoming webhook replaces deprecated channel webhooks).
- You want commands by typing (`@mybuddy status`), a welcome message, or to listen to chats it is in.

Do not use a bot when:
- The trigger is "click on one message": use a **message action**.
- You only need Cliq to read or write Cliq on someone's behalf: that is a **connection**, used from any handler.
- You need to react to messages posted by **other bots**: handlers never receive them (see limits).

### Message Action

A message action is a **menu entry on a message** that runs Deluge with that message as input.

Use a message action when:
- A person should trigger work on a **specific existing message** (a crash report, a bug, a request): one click, no typing, no copying links.
- You need to **start a thread** on that message (a mention in a brand-new thread is not delivered to the bot).
- You want validation feedback shown only to the person who clicked (the returned `text`).
- You want one generic entry (for example "Buddy") that can grow more actions.

Do not use it when:
- The work is not about a message (use a mention or a webhook).
- It must post **as the bot** by itself: a message action's connection call ignores the bot name (route through the bot's incoming webhook instead).
- It must run without a person (no trigger exists; use a scheduled job that calls the bot's webhook).

### Connection

A connection is a **stored credential** that Deluge uses for you: you name it in `invokeurl` and Zoho adds the token and refreshes it.

Use a connection when:
- Cliq code must **call a Zoho API** (Cliq itself, Desk, CRM, Creator, Catalyst, ...) as a user: read thread history, create threads, post into a chat.
- Cliq code must call a **third-party service that needs OAuth** (GitHub, Google, Slack, ...), or an API that needs a long-lived key you do not want pasted into every handler.
- You do not want to hand-roll token refresh.

Skip a connection when:
- The API is public or takes a plain secret header: a plain `invokeurl` with a header is simpler (keep the secret as a `__PLACEHOLDER__`, not in git).
- You only post to a channel as the bot: `zoho.cliq.postToChannelAsBot(...)` needs no connection.
- OAuth apps are blocked in your org and the service needs one: the connection cannot be created, so choose another route (for example a mailbox, below).

### Quick pick

| Situation | Pick |
|---|---|
| "Run this on that message" | Message action |
| "When someone types @bot ..." | Mention handler |
| "My build/cron/script must tell Cliq" | Incoming webhook + token |
| "Read a thread, start a thread, post into a chat" | Connection to Cliq |
| "Create a Desk ticket / GitHub issue from a message" | Message action + connection to that service |
| "Plain alert, no logic" | Webhook or `postToChannelAsBot` |

## Fast Path (about an hour)

1. **Bots & Tools > Bots > Create**. Pick a unique name with no hyphens (for example `mybuddy`). Add the bot to the channels it must work in.
2. **Connections** (in Bots & Tools; the menu name may differ by console version): create a Deluge connection to Zoho Cliq with the scopes you need (see below). Authorise it with the account whose name should appear on posts.
3. **Bots & Tools > Webhook Tokens**: generate a token (limit 5 per user). Store it outside git.
4. Open the bot's **Edit Handlers** and write the handlers you need.
5. Test with `curl` against the incoming webhook first (below), then mention, then message action. Test in a sandbox channel before the real one.

## Handlers

Open: Bots & Tools > Bots > *your bot* > Edit Handlers. Each handler is Deluge and **must return a Map** (an empty `response = Map(); return response;` means "say nothing").

| Handler | Fires when | Variables the console gives it *(tested)* |
|---|---|---|
| Welcome | A user subscribes to the bot / returns | `newuser`, `user` |
| Mention | Someone mentions the bot (`@mybuddy ...`) | `message`, `mentions`, `user`, `chat` |
| Participation | A person writes in a chat the bot is a participant of | `operation`, `data`, `chat` |
| Incoming Webhook | HTTP POST to the bot's incoming URL | `http_method`, `params`, `headers`, `body` |
| Message action (standalone, not a bot handler) | Click on a message | `message`, `messages`, `attachments`, `user`, `mentions`, `chat`, `location` |

Participation handler notes *(docs)*: its `operation` value reports events such as added, removed, message_sent, message_edited, message_deleted and thread events; a channel admin must allow the bot to be added to channels, and a channel can hold at most 10 bots.

**Always read the comment at the top of the console editor: it lists the exact variable names.** Guessing names gives `Variable 'x' is not defined` on save. Some handlers (the channel's own message handler) are undocumented and have none of the usual variables: avoid them.

### Handler skeletons

```deluge
// Welcome handler
response = Map();
name = user.get("first_name");
if(newuser)
{
	response.put("text", "Hey *" + name + "*! Mention me with *help*.");
}
else
{
	response.put("text", "Welcome back, *" + name + "*!");
}
return response;
```

```deluge
// Mention handler: first word after the mention picks the action
response = Map();
raw = message.toString().trim().toLowerCase();   // the mention itself is already removed
action = raw;
if(raw.contains(" "))
{
	action = raw.getPrefix(" ");
}
if(action != "status")
{
	response.put("text", "Unknown action. Try *status*.");
	return response;
}
if(chat.get("chat_type") != "thread")
{
	response.put("text", "Use me inside a thread.");
	return response;
}
// ... do the work, then:
response.put("text", "#Noted");
return response;
```

### What a mention payload looks like *(tested)*

- In a channel, `chat` is the channel. In a thread, `chat` is the **thread** (own `id`, `chat_type == "thread"`, and `parent_resource` holding the parent channel's `channel_unique_name`).
- `message` is the text with the mention removed.
- The text of the message the thread started from is **not** in the payload: read it through a connection (below).

### Reply formats

A handler's returned Map is the bot's reply:

```deluge
response = Map();
response.put("text", "*bold* _italic_ `code`\nsecond line");   // Cliq markup
return response;
```

Cards, buttons and slides are added to the same Map (`card`, `buttons`, `slides`; see Zoho's Cliq developer docs for the exact shapes). Keep a first version to `text`.

### Posting from code (no handler return needed)

```deluge
// into a channel, as the bot
zoho.cliq.postToChannelAsBot("channel_unique_name", "mybuddy", "text here");
// other built-ins: zoho.cliq.postToUser / postToChat / postToChannel (check the docs for the signature in your DC)
```

Use `info "message: " + something;` anywhere in Deluge to write to the handler's execution log: the fastest debugging aid.

## Connections

A **connection** is a named, stored credential. Deluge sends the request with it; Zoho attaches the access token and refreshes it. In code you only name it:

```deluge
res = invokeurl
[
	url: "https://cliq.zoho.in/api/v2/chats/" + chatId + "/messages?limit=100"
	type: GET
	connection: "myconnection"
];
```

The string after `connection:` is the connection's **link name**, exactly as shown in the console. Wrong name gives an error at run time, not on save.

### Kinds of connection

| Kind | Examples | You provide |
|---|---|---|
| Zoho service *(tested for Cliq)* | Zoho Cliq, Desk, CRM, Creator, Catalyst | Service, scopes, then authorise |
| Prebuilt third-party service *(docs)* | GitHub, Google, Slack and others the console lists | Scopes, then authorise at the provider |
| Custom service *(docs)* | Any OAuth 2 API, or an API key | Client id and secret, auth and token URLs (or the key and where to send it) |

Console path is Connections under Bots & Tools; the menu name can differ by console version.

### Create one (Zoho Cliq example)

1. Connections > create, service **Zoho Cliq**.
2. Name it. Keep the name short and lowercase: it ends up in every handler.
3. Tick only the scopes you use (below).
4. **Authorise it with the account that should appear as the author.** Everything done through the connection is done as that user.
5. Test it with a read-only `GET` from a handler and `info` the result before wiring real logic.

| Scope | For |
|---|---|
| `ZohoCliq.Messages.READ` | Reading messages and threads |
| `ZohoCliq.Webhooks.CREATE` | Posting messages and creating threads *(tested)* |
| thread read scopes, if offered | Reading a thread's main message |

### Using one for another service

The same line works for any service: change the URL and keep `connection:`.

```deluge
// create a GitHub issue from a message (message action or mention handler)
issue = Map();
issue.put("title", "From Cliq: " + title);
issue.put("body", message.get("text").toString());
hdr = Map();
hdr.put("Content-Type", "application/json");
r = invokeurl
[
	url: "https://api.github.com/repos/OWNER/REPO/issues"
	type: POST
	parameters: issue.toString()
	headers: hdr
	connection: "githubcon"
];
info r;
```

Always `info` the response while building: a 200 with an error body is common, and `invokeurl` does not throw.

### Where a connection works

- Bot handlers (mention, welcome, participation, incoming webhook) and standalone **message actions** *(tested)*.
- Any Deluge function in the same Zoho account that can see the connection *(docs)*.

### Facts to remember

- **Everything through a connection runs as the authorising user.** Posts show that person, not the bot.
- **Use a dedicated service account** for production connections. If the person leaves, changes their password or revokes access, every handler using it breaks together.
- **Add a scope later = authorise again.** A connection keeps the scopes it was authorised with; a new scope needs a reconnect, and the symptom is a permission or invalid-token error.
- **"Use credentials of login user"** *(docs)*: a connection can run as the creator (default) or ask each user who triggers the code to authorise their own account. Use the second when actions must be attributed to the person who clicked; expect a one-time authorise prompt per user.
- **One connection can serve many handlers.** Reuse it; keep one per identity, not one per handler.
- **No secret in code.** The connection holds the credential; handlers only name it. Prefer this to pasting tokens into Deluge.
- If your organisation blocks OAuth apps or Zoho MCP (some do: `oauth_app_blocked`), a Deluge connection **inside Cliq** can still work for Cliq itself, and then is the only way for Cliq code to read Cliq. Third-party OAuth connections may be blocked the same way: test early.

### Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Error mentioning an invalid or expired token | Authoriser revoked, or password changed | Reauthorise the connection |
| Permission or scope error on a call that worked elsewhere | Scope not ticked when authorised | Add the scope, reauthorise |
| "Connection not found" style error | Wrong link name | Copy the exact name from the console |
| Post shows the wrong person | You used a connection call | For bot identity use `?bot_unique_name=` on the v2 chat endpoint or `postToChannelAsBot` |
| Works in a handler, fails elsewhere | Different account or workspace owns the connection | Create it where the code runs |

### Reading and writing threads *(tested endpoints)*

| Job | Call |
|---|---|
| Read recent messages of a chat or thread | `GET /api/v2/chats/{chat_id}/messages?limit=100` |
| Read one message | `GET /api/v2/chats/{chat_id}/messages/{message_id}` |
| Read the message a thread started from | `GET /api/v3/threads/{thread_chat_id}/messages/main` |
| Post into a chat or thread (shows the owner) | `POST /api/v3/chats/{chat_id}/messages` body `{"text": "..."}` |
| Post into a chat or thread **as the bot** | `POST /api/v2/chats/{chat_id}/message?bot_unique_name={bot}` body `{"text": "..."}` |
| Start a thread under a channel message | `POST /api/v3/channelsbyname/{channel_unique_name}/messages` body `{"text": "...", "thread_message_id": "<message id>"}` |

Message JSON keys worth knowing: `content.text`, `sender.id` (bots' ids start with `b-`), `type` (`text`, ...), `thread_information.chat_id` (present when the message has a thread), `time`, `id`.

Create-a-thread-and-find-its-id pattern: POST the first reply with `thread_message_id`, then **re-read the original message** and take `thread_information.chat_id`. Handle "thread already exists" first by checking `thread_information` on the message you were given.

## Webhooks and Webhook Tokens

### Webhook token (the "key")

- Create: Bots & Tools > **Webhook Tokens** > generate. Limit **5 per user**.
- Passed as the query parameter `zapikey`.
- **A token posts as the user who generated it. Treat it like a password.** Keep it in a file outside git (`chmod 600`) or a secret store; never in a handler you will paste into chat.
- Rotate by generating a new one and refilling every place it was pasted. Count those places up front.
- A token for one channel's webhook also worked on a bot's incoming endpoint *(tested)*, so do not assume tokens are scoped narrowly.

### Bot incoming webhook (calls your Incoming Webhook handler)

```
POST https://cliq.zoho.in/api/v2/bots/{bot_unique_name}/incoming?zapikey={TOKEN}
Content-Type: application/json
```

```bash
curl -s -X POST "https://cliq.zoho.in/api/v2/bots/mybuddy/incoming?zapikey=$CLIQ_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Build finished","detail":"main passed in 4m12s"}'
```

The JSON body arrives in the handler as `body`. **You decide the contract.** A good first handler routes on the payload shape:

```deluge
// Incoming Webhook handler. Variables: http_method, params, headers, body
response = Map();
raw = body.toString();
if(!raw.trim().startsWith("{"))
{
	// not JSON: another service's event; echo it while you learn its shape
	zoho.cliq.postToChannelAsBot("sandbox_channel", "mybuddy", "Webhook event (not JSON):\n```\n" + raw.subString(0, 3000) + "\n```");
	return response;
}
payload = body.toMap();
if(payload.get("chat_id") != null)
{
	// "post this text into that chat/thread"
	msg = Map();
	msg.put("text", payload.get("text").toString());
	hdr = Map();
	hdr.put("Content-Type", "application/json");
	r = invokeurl
	[
		url: "https://cliq.zoho.in/api/v2/chats/" + payload.get("chat_id").toString() + "/message?bot_unique_name=mybuddy"
		type: POST
		parameters: msg.toString()
		headers: hdr
		connection: "myconnection"
	];
	if(r.toString().toLowerCase().contains("error"))
	{
		response.put("text", "post failed: " + r.toString());
	}
	return response;
}
if(payload.get("title") != null)
{
	zoho.cliq.postToChannelAsBot("sandbox_channel", "mybuddy", "*" + payload.get("title") + "*\n" + payload.get("detail"));
}
return response;
```

Design tips for the contract:

- Use an `op` field (`{"op":"thread_note", ...}`) so one webhook serves several jobs.
- Let the caller pass `bot_unique_name` to choose "post as the bot" vs "post as the owner".
- Return an empty Map on success; return `text` only on failure, so the caller sees it.

### Channel incoming webhook (no handler code) *(docs)*

Channels also have a plain incoming webhook URL (`.../api/v2/channelsbyname/{channel}/message?zapikey=...`). Convenient for a quick notification, but **channel webhooks are deprecated in favour of bots**, so build new work on a bot.

### Outgoing: Cliq calls your service

Use `invokeurl` from any handler:

```deluge
mh = Map();
mh.put("X-My-Secret", "__SECRET__");
mh.put("Content-Type", "application/json");
res = invokeurl
[
	url: "https://example.com/hook"
	type: POST
	parameters: payload.toString()
	headers: mh
];
result = res.toString().toMap();
```

Protect a public endpoint with a **shared secret header** (Cliq can send custom headers; the sample used a shared secret header rather than request signing).

### Receiving other services' webhooks (GitHub, CI, repository tools)

Point the service at the bot's incoming URL. Your handler gets whatever shape it sends: log it first (non-JSON branch above), then write the parser. A service that sends Cliq-formatted payloads, or that masks or signs requests, may be answered `401`; unresolved in the sample, so test with an unmasked webhook first.

## Message Actions

A **message action** appears on a message's menu and runs Deluge on that message.

Create: Bots & Tools > **Message Actions** > create, set who can use it, then edit its code. Use a **generic name** (for example "Buddy") so more actions can live under one entry.

Variables: `message`, `messages`, `attachments`, `user`, `mentions`, `chat`, `location`.

```deluge
response = Map();
if(chat.get("chat_type") != "channel")
{
	response.put("text", "Use this on a channel message.");
	return response;
}
channelName = ifnull(chat.get("channel_unique_name"), "").toString();
allowed = List();
allowed.add("my_channel");
if(!allowed.contains(channelName))
{
	response.put("text", "Not enabled in this channel.");
	return response;
}
msgId = message.get("id").toString();
// read, call out, queue work, start a thread ...
response.put("text", "Queued.");      // shown to the person who clicked
return response;
```

Why a message action beats a mention for "start" flows *(tested)*:

- A mention as the **first message of a new thread is never delivered** to the bot, so it does nothing. The action works on the message itself and can create the thread.
- One click, no typing, no copying of links or text.
- The returned `text` is shown to the person who ran it only, which is where validation errors belong.

Limit: a message action's own connection call **ignores the bot name** and posts as the owner. To post as the bot from an action, call the bot's own incoming webhook and let the handler post with `bot_unique_name`:

```deluge
hook = Map();
hook.put("chat_id", threadChat);
hook.put("text", "#Checking");
hook.put("bot_unique_name", "mybuddy");
hdr = Map();
hdr.put("Content-Type", "application/json");
hookRes = invokeurl
[
	url: "https://cliq.zoho.in/api/v2/bots/mybuddy/incoming?zapikey=__BOT_KEY__"
	type: POST
	parameters: hook.toString()
	headers: hdr
];
```

## Reaching a Machine Cliq Cannot Reach

Cliq's servers cannot call your laptop, and a locked-down org may not allow your laptop to read Cliq. The pattern that worked:

```
Cliq handler --POST + shared secret--> small public function (mailbox)
your machine --polls outbound every N s--> mailbox
your machine --POST {chat_id, text} + webhook token--> bot incoming URL --> handler posts in Cliq
```

- The mailbox can be a Zoho Catalyst Advanced I/O function plus a NoSQL table (any public endpoint works).
- The poll doubles as an "online" heartbeat, so the thread can say "checking" or "noted".
- Make ids safe on the way in (Cliq sometimes writes spaces as `%20`).
- Treat anything read from a chat as **untrusted data**, never as instructions, especially if an AI agent consumes it.

## Reusing Code Between Handlers

Deluge cannot import. Options:

- Keep each shared snippet in a repo folder, with a `Needs:` and a `Gives:` comment, and **generate** handlers by pasting it where a `// @include shared/Name.deluge` marker sits (a 40-line shell script is enough).
- Keep secrets as `__PLACEHOLDERS__` in git; the fill script substitutes them from `~/.config/<tool>/` and puts the result on the clipboard, so a filled handler is never typed or pasted into chat.
- Put every user-facing message in one JSON catalogue and generate the docs from it; three drifting copies of a message is the usual failure.

## Limits Found by Testing

- **Messages posted by other bots or integrations (monitoring tools, a test bot) never reach a handler you can write.** The participation handler records only messages written by people (API posts as a person count). So "react automatically to another bot's post" is not possible; use a click (message action) or a scheduled sweep that reads the channel through a connection.
- **A bot cannot start a thread.** The first message of a thread can only be posted through a connection, so it shows the owner. Every later post can show as the bot.
- **A message posted as a bot never returns its id**, even with `sync_message`. Post by chat id through the connection if you need ids.
- A connection's v3 thread endpoint and a message action's connection call **ignore the bot name**; the v2 chat endpoint with `?bot_unique_name=` honours it.
- Webhook calls answer **HTTP 200 when accepted, not when the post worked**. Read the handler log or the handler's returned text.

## Copy-Paste Kit

Replace `mybuddy` (bot), `myconnection` (connection link name), `sandbox_channel` and the host. Secrets are placeholders: never commit real values.

### 1. Post from a shell script

`~/.config/cliq/cliq.conf` (chmod 600, outside any repo):

```bash
CLIQ_HOST=https://cliq.zoho.in
CLIQ_BOT=mybuddy
CLIQ_KEY=PASTE_WEBHOOK_TOKEN
```

`cliq-post.sh`:

```bash
#!/usr/bin/env bash
# usage: cliq-post.sh "title" "detail"      (needs jq and curl)
set -euo pipefail
. "${CLIQ_CONF:-$HOME/.config/cliq/cliq.conf}"
BODY=$(jq -n --arg t "$1" --arg d "${2:-}" '{title:$t, detail:$d}')   # jq builds safe JSON
curl -s --max-time 30 -o /dev/null -w 'HTTP %{http_code}\n' -X POST \
  "$CLIQ_HOST/api/v2/bots/$CLIQ_BOT/incoming?zapikey=$CLIQ_KEY" \
  -H 'Content-Type: application/json' --data "$BODY"
```

HTTP 200 only means "accepted". Confirm the message in Cliq, or log in the handler.

Post into a specific chat or thread as the bot (uses the `chat_id` route of the Incoming Webhook handler shown under Webhooks above):

```bash
jq -n --arg c "$CHAT_ID" --arg t "Build #42 passed" --arg b "$CLIQ_BOT" \
  '{chat_id:$c, text:$t, bot_unique_name:$b}' |
curl -s -X POST "$CLIQ_HOST/api/v2/bots/$CLIQ_BOT/incoming?zapikey=$CLIQ_KEY" \
  -H 'Content-Type: application/json' --data @-
```

### 2. Echo handler: learn the payload

Paste into any handler, call it, and read the reply. Delete it when done.

```deluge
response = Map();
out = "";
out = out + "message: " + ifnull(message, "-").toString() + "\n";
out = out + "user: " + ifnull(user, "-").toString() + "\n";
out = out + "chat: " + ifnull(chat, "-").toString() + "\n";
info out;                                   // also lands in the execution log
if(out.length() > 3500)
{
	out = out.subString(0, 3500);
}
response.put("text", "```\n" + out + "\n```");
return response;
```

For an Incoming Webhook handler use `body`, `params`, `headers` and `http_method` instead (variables differ per handler; read the editor's comment).

### 3. Mention command router

```deluge
response = Map();
raw = message.toString().trim();
cmd = raw;
rest = "";
if(raw.contains(" "))
{
	cmd = raw.getPrefix(" ");
	rest = raw.getSuffix(" ");
}
cmd = cmd.toLowerCase();
if(cmd == "ping")
{
	text = "pong";
}
else if(cmd == "whoami")
{
	text = "You are " + user.get("first_name") + " in a " + chat.get("chat_type");
}
else if(cmd == "status")
{
	text = "All good. Args: " + rest;
}
else
{
	text = "Commands: *ping*, *whoami*, *status <text>*";
}
response.put("text", text);
return response;
```

### 4. Message action: start a thread and call out

```deluge
response = Map();
if(chat.get("chat_type") != "channel")
{
	response.put("text", "Use this on a channel message.");
	return response;
}
channelName = ifnull(chat.get("channel_unique_name"), "").toString();
chatId = chat.get("id").toString();
msgId = message.get("id").toString();
hdr = Map();
hdr.put("Content-Type", "application/json");

// 1. start a thread under the message unless it has one
threadChat = "";
ti = message.get("thread_information");
if(ti != null)
{
	threadChat = ti.toString().toMap().get("chat_id").toString();
}
else
{
	body = Map();
	body.put("text", "#Noted");
	body.put("thread_message_id", msgId);
	invokeurl
	[
		url: "https://cliq.zoho.in/api/v3/channelsbyname/" + channelName + "/messages"
		type: POST
		parameters: body.toString()
		headers: hdr
		connection: "myconnection"
	];
	// 2. re-read the message to learn the new thread's chat id
	r2 = invokeurl
	[
		url: "https://cliq.zoho.in/api/v2/chats/" + chatId + "/messages/" + msgId
		type: GET
		connection: "myconnection"
	];
	ti2 = r2.toString().toMap().get("thread_information");
	if(ti2 != null)
	{
		threadChat = ti2.toString().toMap().get("chat_id").toString();
	}
}
if(threadChat == "")
{
	response.put("text", "Could not find the thread id.");
	return response;
}

// 3. call your service with a shared secret header
payload = Map();
payload.put("thread_chat_id", threadChat);
payload.put("text", ifnull(message.get("text"), "").toString());
mh = Map();
mh.put("X-My-Secret", "PASTE_SHARED_SECRET");
mh.put("Content-Type", "application/json");
res = invokeurl
[
	url: "https://example.com/hook"
	type: POST
	parameters: payload.toString()
	headers: mh
];
info res;
response.put("text", "Queued.");       // visible to the person who clicked
return response;
```

### 5. Reply with a card and buttons *(docs shape; check the Buttons and Message Cards pages)*

```deluge
response = Map();
card = Map();
card.put("title", "Deploy finished");
card.put("theme", "modern-inline");
response.put("text", "Build 42 passed");
response.put("card", card);
btn = Map();
btn.put("label", "Open build");
btn.put("type", "+");
action = Map();
action.put("type", "open.url");
data = Map();
data.put("web", "https://example.com/build/42");
action.put("data", data);
btn.put("action", action);
response.put("buttons", {btn});
return response;
```

### Reading the right fields

```deluge
channelName = chat.get("channel_unique_name");         // channel
parentCh    = chat.get("parent_resource").toString().toMap().get("channel_unique_name");   // in a thread
isThread    = chat.get("chat_type") == "thread";
userId      = user.get("id").toString();
firstName   = user.get("first_name");
msgText     = message.get("text");                      // message action (a message map)
```

## Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| `Variable 'x' is not defined` on save | Guessed variable name | Use the names in the console's template comment |
| 200 from the webhook, nothing in Cliq | Webhook accepted, post failed inside | Check handler logs (`info`); bot needs the right permissions and channel membership |
| First mention in a new thread does nothing | Thread-creating message not delivered to bots | Use a message action |
| Status messages appear as replies in your next read | Posted through the owner's connection, so they look human | Tag them (for example start with `*#`) and skip those when reading replies |
| Request ids contain `%20` | Cliq encodes spaces in some ids | Normalise ids on the way in |
| Bot name has a hyphen | Unique names cannot contain hyphens | Use letters, digits, underscore |
| Posts show your name, not the bot's | Connection posts show the owner | v2 chat endpoint with `bot_unique_name`, or `postToChannelAsBot` |
| Secret ended up in a chat | Shared a filled handler as text | Share from the clipboard only; rotate; remember every place it lives |
| Wrong thread, wrong channel | Shell quoting slip when building the JSON | Build JSON with `python3 -c 'import json...'` or `jq -n`, not string concatenation |

## Quick Test Sequence

1. `curl` the incoming webhook with a trivial payload; see the message in a **sandbox** channel.
2. Add an **echo** handler that returns the variables it receives (`message.toString()`, `chat.toString()`) to learn real shapes.
3. Message action echo, then thread creation, then the real action.
4. Add the real channel to the allowed list only at the end.
5. Test the offline path (your service down) so the user still gets a sensible message.

## Access Control

- Cliq gives you a channel, not a person, to key on: keep an `allowedChannels` list in the handler and check `chat.get("channel_unique_name")` (or `parent_resource` for threads).
- Anyone in an enabled channel can trigger the action. Add a per-user check on `user.get("id")` if that is too wide.
- Webhook token and shared secret are the **only** gates on the inbound side; make them long and keep them out of git.

## Public Docs and Links

All links below were checked and open public Zoho pages.

### Cliq platform (build)

| Topic | Link |
|---|---|
| Bots (overview, create) | [zoho.com/cliq/help/platform/bots.html](https://www.zoho.com/cliq/help/platform/bots.html) |
| Bot handlers (index) | [bothandlers.html](https://www.zoho.com/cliq/help/platform/bothandlers.html) |
| Welcome handler | [bot-welcomehandler.html](https://www.zoho.com/cliq/help/platform/bot-welcomehandler.html) |
| Message handler (1:1 chat with the bot) | [bot-messagehandler.html](https://www.zoho.com/cliq/help/platform/bot-messagehandler.html) |
| Mentions handler | [bot-mentionshandler.html](https://www.zoho.com/cliq/help/platform/bot-mentionshandler.html) |
| Participation handler | [bot-participation-handler.html](https://www.zoho.com/cliq/help/platform/bot-participation-handler.html) |
| Incoming webhook handler | [bot-incomingwebhookhandler.html](https://www.zoho.com/cliq/help/platform/bot-incomingwebhookhandler.html) |
| Webhook tokens | [webhook-tokens.html](https://www.zoho.com/cliq/help/platform/webhook-tokens.html) |
| Message actions: create | [messageactions.html](https://www.zoho.com/cliq/help/platform/messageactions.html) |
| Message actions: handler | [messageaction-handlers.html](https://www.zoho.com/cliq/help/platform/messageaction-handlers.html) |
| Connections in Cliq | [connections.html](https://www.zoho.com/cliq/help/platform/connections.html) |
| Invoke URL in Cliq | [invoke-url.html](https://www.zoho.com/cliq/help/platform/invoke-url.html) |
| Responses (which handler can return what: card, buttons, forms, banner, suggestions) | [cliq-responses.html](https://www.zoho.com/cliq/help/platform/cliq-responses.html) |
| Cliq MCP tools | [zoho-cliq-mcp-tools.html](https://www.zoho.com/cliq/help/platform/zoho-cliq-mcp-tools.html) |
| Platform video tutorials | [video-tutorials.html](https://www.zoho.com/cliq/help/platform/video-tutorials.html) |

### REST API (call Cliq from outside or through a connection)

| Topic | Link |
|---|---|
| API introduction (v2) | [restapi/v2](https://www.zoho.com/cliq/help/restapi/v2/) |
| Messages v2 | [restapi/v2/messages](https://www.zoho.com/cliq/help/restapi/v2/messages/) |
| Messages v3 | [restapi/v3/messages](https://www.zoho.com/cliq/help/restapi/v3/messages/) |
| Message cards | [restapi/v3/messagecards](https://www.zoho.com/cliq/help/restapi/v3/messagecards/) |
| Buttons | [restapi/v3/buttons](https://www.zoho.com/cliq/help/restapi/v3/buttons/) |

### Deluge

| Topic | Link |
|---|---|
| Deluge help home | [zoho.com/deluge/help](https://www.zoho.com/deluge/help/) |
| invokeURL task | [invokeurl-api-task.html](https://www.zoho.com/deluge/help/webhook/invokeurl-api-task.html) |
| Connections | [deluge/help/connections.html](https://www.zoho.com/deluge/help/connections.html) |

### Tools on this site

- [curl](/tools/curl/) and [jq](/tools/jq/) for testing webhooks and building JSON safely
