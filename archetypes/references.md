---
title: "{{ replace .Name "-" " " | title }}"
description: "One sentence: what this is."
date: {{ .Date }}
draft: false
refkind: "article"   # collection, article, spec, inspiration, tool, font or palette
link: "https://"
why: "One or two sentences: why it is here. An entry without a reason does not belong."
added: {{ .Date | time.Format "2006-01-02" }}
categories: ["references"]
tags: []
---

Anything more worth saying about it. Keep it short.
