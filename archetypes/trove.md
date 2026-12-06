---
title: "{{ replace .Name "-" " " | title }}"
description: "One short sentence: what it is."
date: {{ .Date }}
draft: false
refkind: "talk"   # talk, video, playlist, article, tool, font, palette or collection
link: "https://"
why: "One or two sentences: why it is useful. An entry without a reason does not belong."
added: {{ .Date | time.Format "2006-01-02" }}
categories: ["trove"]
tags: []   # for example the speaker's name, or a topic
---

Anything more worth saying about it. Keep it short.
