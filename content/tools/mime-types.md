---
title: "MIME Types"
date: 2026-12-14T00:00:00Z
draft: false
description: "The Content-Type for common file extensions, which ones are registered with IANA, and how to set them."
categories: ["tools"]
tags: ["mime", "content-type", "http", "web", "files"]
---

## Overview

A **MIME type** (also called a media type) names what a file holds, as `type/subtype`. A server sends it in the `Content-Type` header, and the browser decides what to do from that header, not from the file name.

Types marked **convention** are widely used but are not in the [IANA registry](https://www.iana.org/assignments/media-types/media-types.xhtml).

## Rules Worth Knowing

- Add `; charset=utf-8` to text types: `Content-Type: text/html; charset=utf-8`.
- Use `application/octet-stream` when the type is unknown; browsers download it.
- Send `X-Content-Type-Options: nosniff` so the browser does not guess a different type.
- JavaScript is `text/javascript`.

## Text, Web and Data

| Extensions | MIME type | Status |
|---|---|---|
| `.txt` | `text/plain` | registered |
| `.html` `.htm` | `text/html` | registered |
| `.css` | `text/css` | registered |
| `.csv` | `text/csv` | registered |
| `.tsv` | `text/tab-separated-values` | registered |
| `.js` `.mjs` | `text/javascript` | registered |
| `.md` | `text/markdown` | registered |
| `.xml` | `application/xml` | registered |
| `.ics` | `text/calendar` | registered |
| `.vcf` | `text/vcard` | registered |
| `.json` | `application/json` | registered |
| `.ndjson` | `application/x-ndjson` | convention |
| `.yaml` `.yml` | `application/yaml` | registered |
| `.toml` | `application/toml` | registered |
| `.wasm` | `application/wasm` | registered |
| `.rtf` | `application/rtf` | registered |
| `.pdf` | `application/pdf` | registered |

## Images

| Extensions | MIME type | Status |
|---|---|---|
| `.png` | `image/png` | registered |
| `.jpg` `.jpeg` | `image/jpeg` | registered |
| `.gif` | `image/gif` | registered |
| `.webp` | `image/webp` | registered |
| `.avif` | `image/avif` | registered |
| `.svg` | `image/svg+xml` | registered |
| `.ico` | `image/vnd.microsoft.icon` | registered |
| `.bmp` | `image/bmp` | registered |
| `.tif` `.tiff` | `image/tiff` | registered |
| `.heic` | `image/heic` | registered |
| `.apng` | `image/apng` | registered |

## Audio and Video

| Extensions | MIME type | Status |
|---|---|---|
| `.mp3` | `audio/mpeg` | registered |
| `.wav` | `audio/wav` | convention |
| `.ogg` `.oga` `.opus` | `audio/ogg` | registered |
| `.flac` | `audio/flac` | registered |
| `.aac` | `audio/aac` | registered |
| `.m4a` | `audio/mp4` | registered |
| `.weba` | `audio/webm` | convention |
| `.mid` | `audio/midi` | convention |
| `.mp4` `.m4v` | `video/mp4` | registered |
| `.webm` | `video/webm` | convention |
| `.mov` | `video/quicktime` | registered |
| `.avi` | `video/x-msvideo` | convention |
| `.mkv` | `video/x-matroska` | convention |
| `.mpeg` `.mpg` | `video/mpeg` | registered |
| `.ogv` | `video/ogg` | registered |
| `.3gp` | `video/3gpp` | registered |

## Fonts

| Extensions | MIME type | Status |
|---|---|---|
| `.woff` | `font/woff` | registered |
| `.woff2` | `font/woff2` | registered |
| `.ttf` | `font/ttf` | registered |
| `.otf` | `font/otf` | registered |

## Office Documents

| Extensions | MIME type | Status |
|---|---|---|
| `.doc` | `application/msword` | registered |
| `.docx` | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` | registered |
| `.xls` | `application/vnd.ms-excel` | registered |
| `.xlsx` | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` | registered |
| `.ppt` | `application/vnd.ms-powerpoint` | registered |
| `.pptx` | `application/vnd.openxmlformats-officedocument.presentationml.presentation` | registered |
| `.odt` | `application/vnd.oasis.opendocument.text` | registered |
| `.ods` | `application/vnd.oasis.opendocument.spreadsheet` | registered |
| `.odp` | `application/vnd.oasis.opendocument.presentation` | registered |
| `.epub` | `application/epub+zip` | registered |

## Archives and Programs

| Extensions | MIME type | Status |
|---|---|---|
| `.zip` | `application/zip` | registered |
| `.gz` | `application/gzip` | registered |
| `.tar` | `application/x-tar` | convention |
| `.bz2` | `application/x-bzip2` | convention |
| `.xz` | `application/x-xz` | convention |
| `.7z` | `application/x-7z-compressed` | convention |
| `.rar` | `application/vnd.rar` | registered |
| `.jar` | `application/java-archive` | registered |
| `.apk` | `application/vnd.android.package-archive` | convention |
| `.dmg` | `application/x-apple-diskimage` | convention |
| `.exe` | `application/vnd.microsoft.portable-executable` | registered |
| `.msi` | `application/x-msdownload` | convention |
| `.sh` | `application/x-sh` | convention |
| `.bin` | `application/octet-stream` | registered |
| `.iso` | `application/x-iso9660-image` | convention |

## Other

| Extensions | MIME type | Status |
|---|---|---|
| `.sql` | `application/sql` | registered |
| `.rss` | `application/rss+xml` | convention |
| `.atom` | `application/atom+xml` | registered |
| `.webmanifest` | `application/manifest+json` | registered |
| `.map` | `application/json` | registered |
| `.jsonld` | `application/ld+json` | registered |
| `.glb` | `model/gltf-binary` | registered |
| `.gltf` | `model/gltf+json` | registered |
| `.stl` | `model/stl` | registered |

## Check and Set a Type

```bash
# What a file holds, judged by its contents
file --mime-type -b photo.jpg

# What a server says it is sending
curl -sI https://example.com/ | grep -i '^content-type'
```

```nginx
# Nginx: load the standard table, with a fallback
include       mime.types;
default_type  application/octet-stream;
```

## See Also

- [IANA media types](https://www.iana.org/assignments/media-types/media-types.xhtml) - the registry itself
- [Nginx](/tools/nginx/) - serving files with the right type
- [HTTP Status Codes](/tools/http-status-codes/) - the other half of a response
