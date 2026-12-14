---
title: "HTTP Status Codes"
date: 2026-12-14T00:00:00Z
draft: false
description: "What each HTTP status code means, when to send it, and which of two similar codes to choose."
categories: ["tools"]
tags: ["http", "status-codes", "api", "web", "rest"]
---

## Overview

A **status code** is the three-digit number at the start of every HTTP response. The first digit gives the class, so a client that does not know a code can still treat it by its class. The names here follow the [IANA registry](https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml).

| Class | Meaning |
|---|---|
| 1xx | Information: keep going |
| 2xx | Success |
| 3xx | Redirection: look elsewhere, or use your cached copy |
| 4xx | The request was wrong |
| 5xx | The server failed |

## Which One to Use

| Choosing between | Use the first when | Use the second when |
|---|---|---|
| `401` and `403` | The caller is not signed in, or the sign-in is wrong | The caller is known and is not allowed |
| `403` and `404` | It is fine to admit the thing exists | You want to hide that it exists |
| `400` and `422` | The request cannot be parsed | It parses, but a value is not valid |
| `404` and `410` | It is not here | It was here and is gone for good |
| `301` and `308` | A moved page read with GET | A moved address that must keep the method and body |
| `302` and `307` | An old client, and the method does not matter | A temporary move that keeps the method and body |
| `502` and `504` | The server behind answered badly | The server behind did not answer in time |
| `429` and `503` | This caller is sending too much | The whole service cannot answer |

`429` and `503` often carry a `Retry-After` header: wait that long before trying again.

## 1xx: Information

| Code | Name | Meaning | Notes |
|---|---|---|---|
| `100` | Continue | The request headers were accepted: send the body. | Used with Expect: 100-continue for big uploads. |
| `101` | Switching Protocols | The server agrees to change protocol, for example to WebSocket. |  |
| `102` | Processing | The server has the request and is still working on it (WebDAV). | Rarely seen. |
| `103` | Early Hints | Headers to start loading files while the real answer is prepared. | Used with Link headers to preload. |

## 2xx: Success

| Code | Name | Meaning | Notes |
|---|---|---|---|
| `200` | OK | The request worked, and the answer is in the body. |  |
| `201` | Created | A new thing was made. The Location header usually says where. | The usual answer to a successful POST that creates something. |
| `202` | Accepted | The request was taken but is not done yet. | For work that finishes later; give a way to check progress. |
| `203` | Non-Authoritative Information | The answer comes from a copy, such as a proxy, not the original. |  |
| `204` | No Content | It worked, and there is nothing to send back. | Common for DELETE and for saving a form. |
| `205` | Reset Content | It worked: the client should clear the form it sent. |  |
| `206` | Partial Content | Only the part asked for (a Range request) is sent. | Used for resuming downloads and for video. |
| `207` | Multi-Status | Several results in one answer (WebDAV). |  |
| `208` | Already Reported | Members were already listed earlier in this answer (WebDAV). |  |
| `226` | IM Used | The answer is the result of instance manipulations applied to the current copy. | Very rare. |

## 3xx: Redirection

| Code | Name | Meaning | Notes |
|---|---|---|---|
| `300` | Multiple Choices | There is more than one possible answer to choose from. | Rare. |
| `301` | Moved Permanently | The address has changed for good: use the new one from now on. | Browsers and search engines remember it. May change POST into GET: use 308 to keep the method. |
| `302` | Found | The thing is at another address for now. | Browsers often turn POST into GET. Prefer 303 or 307 to be exact. |
| `303` | See Other | Go and GET another address to see the result. | The usual answer after a form POST ("post, redirect, get"). |
| `304` | Not Modified | Your cached copy is still good: nothing new to send. | The answer to a conditional request (If-None-Match, If-Modified-Since). It has no body. |
| `305` | Use Proxy | Use the proxy named in Location. | Deprecated and ignored by browsers for safety. |
| `307` | Temporary Redirect | Go to another address for now, and repeat the same method and body. | Like 302 but exact: a POST stays a POST. |
| `308` | Permanent Redirect | The address has changed for good, and the same method and body must be repeated. | Like 301 but exact. |

## 4xx: Client Errors

| Code | Name | Meaning | Notes |
|---|---|---|---|
| `400` | Bad Request | The request is malformed or invalid, and the server will not process it. | Say what was wrong in the body. |
| `401` | Unauthorized | You are not signed in, or the sign-in is wrong. | The name is misleading: it means "not authenticated". It must carry a WWW-Authenticate header. |
| `402` | Payment Required | Reserved for a payment system; some services use it for billing limits. |  |
| `403` | Forbidden | The server knows who you are and will not allow this. | Signing in again will not help. Some sites use 404 here to hide that a thing exists. |
| `404` | Not Found | There is nothing at this address. | The most famous one. Also used to hide things on purpose. |
| `405` | Method Not Allowed | The address exists, but not for this method (GET, POST...). | Must send an Allow header listing the methods that work. |
| `406` | Not Acceptable | The server cannot answer in any format the Accept headers allow. |  |
| `407` | Proxy Authentication Required | A proxy needs you to sign in first. |  |
| `408` | Request Timeout | The server gave up waiting for the request to finish arriving. |  |
| `409` | Conflict | The request clashes with the current state, for example an edit conflict. | Say how to resolve it. |
| `410` | Gone | It was here and is removed for good. | Stronger than 404: search engines drop it sooner. |
| `411` | Length Required | The server needs a Content-Length header. |  |
| `412` | Precondition Failed | A condition in the request headers (If-Match...) was not true. | Used to stop lost updates. |
| `413` | Content Too Large | The request body is bigger than the server accepts. | Called "Payload Too Large" before 2022. |
| `414` | URI Too Long | The address is longer than the server accepts. | Move the data into the body. |
| `415` | Unsupported Media Type | The server does not accept the format of the body (Content-Type). |  |
| `416` | Range Not Satisfiable | The byte range asked for is outside the file. |  |
| `417` | Expectation Failed | The server cannot meet the Expect header. |  |
| `418` | I'm a teapot | A joke code from an April Fools' RFC. | IANA lists 418 as unused: do not give it a real meaning. |
| `421` | Misdirected Request | The request went to a server that cannot answer for that site. | Seen with HTTP/2 connection reuse. |
| `422` | Unprocessable Content | The request is well formed, but its content is not valid. | Common for validation errors in APIs. Called "Unprocessable Entity" before 2022. |
| `423` | Locked | The thing is locked (WebDAV). |  |
| `424` | Failed Dependency | It failed because an earlier request it depended on failed (WebDAV). |  |
| `425` | Too Early | The server will not risk handling a request that could be replayed. | Relates to TLS early data. |
| `426` | Upgrade Required | The client must switch to another protocol first. | Must send an Upgrade header. |
| `428` | Precondition Required | The server requires the request to be conditional. | Used to stop lost updates. |
| `429` | Too Many Requests | You are sending too many requests: slow down. | Often has a Retry-After header. This is rate limiting. |
| `431` | Request Header Fields Too Large | The headers are too big, in total or one of them. | A common cause is huge cookies. |
| `451` | Unavailable For Legal Reasons | The thing is blocked for a legal reason. | The number is a nod to the novel Fahrenheit 451. |

## 5xx: Server Errors

| Code | Name | Meaning | Notes |
|---|---|---|---|
| `500` | Internal Server Error | The server hit a problem it did not expect. | A bug or a crash on the server. Not the client's fault. |
| `501` | Not Implemented | The server does not support the method or feature. |  |
| `502` | Bad Gateway | A server acting as a gateway got a bad answer from the one behind it. | Often means the app behind a proxy is down. |
| `503` | Service Unavailable | The server cannot answer right now: overloaded or down for work. | Often has a Retry-After header. Usually temporary. |
| `504` | Gateway Timeout | A gateway did not get an answer from the server behind it in time. |  |
| `505` | HTTP Version Not Supported | The server does not support this HTTP version. |  |
| `506` | Variant Also Negotiates | A server setup error in content negotiation. | Very rare. |
| `507` | Insufficient Storage | The server has no room to store what it needs to (WebDAV). |  |
| `508` | Loop Detected | The server found an infinite loop while processing (WebDAV). |  |
| `510` | Not Extended | The request needs further extensions the server lacks. | Obsolete. |
| `511` | Network Authentication Required | You must sign in to the network first, as at a hotel or café. | Sent by captive portals. |

## See the Code From a Terminal

```bash
# Only the status code
curl -s -o /dev/null -w "%{http_code}\n" https://example.com

# Status line and response headers
curl -sI https://example.com
```

## See Also

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110) - the standard that defines most of these codes
- [Curl](/tools/curl/) - send requests and read responses
- [REST API Spec](/specs/rest-api/) - which codes an API should return
