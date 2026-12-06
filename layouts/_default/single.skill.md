---
name: {{ .Params.name | default .File.ContentBaseName }}
description: {{ (.Params.skill_description | default .Description) | jsonify }}
---

# {{ .Title }}

{{- /* A skill is loaded into the agent's context: drop the human-only footer (a table that repeats the steps, and link lists). */ -}}
{{ $body := .RawContent }}
{{ if eq .Section "skills" }}{{ $body = index (split $body "\n## Quick Reference") 0 }}{{ end }}
{{ $body }}

---

Source: {{ .Permalink }} (the same page as a QuickRef article; re-download to update)
