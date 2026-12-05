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

Everything marked *tested* was verified on a real integration (TIB-AndroidBuddy: a crash in a channel becomes a thread, an analysis request and status replies). Items marked *docs* come from Zoho's documentation and were not exercised there.

> Hosts differ per data centre: `cliq.zoho.com`, `cliq.zoho.in`, `cliq.zoho.eu`, `cliq.zoho.com.au`. Snippets below use `cliq.zoho.in`; swap in yours.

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

Rule of thumb: **inbound to Cliq = webhook + token; click or type in Cliq = message action or mention; Cliq calling out = `invokeurl`; Cliq calling Cliq = connection.**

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
if(action != "rca")
{
	response.put("text", "Unknown action. Try *rca*.");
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

## Connections (Deluge connection to Cliq)

A **connection** lets Deluge call Cliq's REST API as a Zoho user (OAuth handled for you). In code you only name it:

```deluge
res = invokeurl
[
	url: "https://cliq.zoho.in/api/v2/chats/" + chatId + "/messages?limit=100"
	type: GET
	connection: "myconnection"
];
```

How to create: Connections in the console (Bots & Tools), service **Zoho Cliq**, name it (this is the string you pass as `connection:`), choose scopes, then **authorise it with the account that should appear as the author**.

| Scope | For |
|---|---|
| `ZohoCliq.Messages.READ` | Reading messages and threads |
| `ZohoCliq.Webhooks.CREATE` | Posting messages and creating threads *(tested)* |
| thread read scopes, if offered | Reading a thread's main message |

Facts to remember:

- **Posts made through a connection show as the connection's owner**, not as the bot.
- One connection works from bot handlers **and** from standalone message actions.
- If your organisation blocks OAuth apps or Zoho MCP (some corporate accounts do: `oauth_app_blocked`), a Deluge connection inside Cliq still works, and is then the only way for Cliq code to read Cliq.
- Connections also exist for third-party services (GitHub, Google, ...); the pattern is the same: create it, then `connection: "name"` in `invokeurl`.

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

- **Messages posted by bots (Apptics, other bots, a test bot) never reach a handler you can write.** The participation handler records only messages written by people (API posts as a person count). So "react automatically to another bot's post" is not possible; use a click (message action) or a scheduled sweep that reads the channel through a connection.
- **A bot cannot start a thread.** The first message of a thread can only be posted through a connection, so it shows the owner. Every later post can show as the bot.
- **A message posted as a bot never returns its id**, even with `sync_message`. Post by chat id through the connection if you need ids.
- A connection's v3 thread endpoint and a message action's connection call **ignore the bot name**; the v2 chat endpoint with `?bot_unique_name=` honours it.
- Webhook calls answer **HTTP 200 when accepted, not when the post worked**. Read the handler log or the handler's returned text.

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
| Python HTTPS fails on macOS | No CA bundle | Use `curl` for the call |
| Replacing a Catalyst function removed its env vars | Code upload resets console config | Ship secrets in the bundle (`secret.json`) and read the env var first, the file second |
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

## See Also

- Sample integration: TIB-AndroidBuddy (`docs/how-we-built-it.md`, `src/bots/`, `src/messageActions/`, `src/shared/`, `src/scripts/fill-handler.sh`)
- Zoho Cliq developer docs: Platform > Bots, Message Actions, Webhooks, Connections
- Deluge `invokeurl` reference
- [curl](/tools/curl/), [jq](/tools/jq/) for testing webhooks
