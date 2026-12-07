---
title: "{{ replace .Name "-" " " | title }}"
description: "One short sentence: what it is."
date: {{ .Date }}
draft: false
refkind: "talk"   # channel, talk, video, playlist, article, tool, font, palette or collection
link: "https://"
# video: ""      # a YouTube video id, to play it on the page
# start: 0       # seconds to start the video at
# cta: ""        # an optional second link, shown as the main button
# cta_label: ""  # its label, for example "Read the guide"
# playlist: ""   # or a YouTube playlist id
why: "One or two sentences: why it is useful. An entry without a reason does not belong."
added: {{ .Date | time.Format "2006-01-02" }}
categories: ["trove"]
tags: []   # for example the speaker's name, or a topic
---

Anything more worth saying about it. Keep it short.
