{{- /* The Markdown copy of a page (<page>/index.md): the title, the description, the link if it is a saved reference, then the page text. */ -}}
# {{ .Title }}

{{ with .Description }}{{ . }}

{{ end }}{{ with .Params.link }}Link: {{ . }}

{{ with $.Params.why }}Why it is here: {{ . }}

{{ end }}{{ end }}{{ .RawContent | replaceRE `\{\{<\s*tool\s+([^>]*?)\s*>\}\}` "> Interactive tool (on the web page): $1" | replaceRE `\{\{<\s*/tool\s*>\}\}` "" }}

---
Source: {{ .Permalink }}
