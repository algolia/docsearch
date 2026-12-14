---
"@docsearch/react": patch
---

Render hit attributes without a snippet as text instead of HTML, so raw markup in indexed records or recent searches no longer runs. HTML entities now decode in a single pass, including numeric ones. Ask AI markdown escapes raw `<pre>` and `<script>` tags and always escapes code blocks.
