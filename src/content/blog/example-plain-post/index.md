---
title: How to write a Carte blog post
description: A template showing every field and the Markdown a post can use. Copy this folder to start a new post by hand, or use the editor at /admin/.
date: 2026-01-01
authors:
  - Carte
tags:
  - Guide
cover: cover.jpg
coverAlt: Students working together at laptops in a bright study space
draft: true
---

This post is a template. It never appears on the live site, because `draft` is `true`. To publish a real post, copy this folder, rename it (the folder name becomes the address, for example `/blog/my-new-post`), and set `draft` to `false` when it's ready.

## Headings

Use `##` for sections and `###` for subsections. The post title is already the page's main heading, so don't use a single `#`.

### A subsection

Keep paragraphs short. Write in plain language, and use sentence case in headings.

## Lists

- Bulleted lists use a dash
- Each item on its own line
  - Indent two spaces for a nested item

1. Numbered lists use numbers
2. In order

## Quotes and emphasis

> A blockquote sets off a quotation or a key finding.

Use **bold** sparingly for the one thing a reader must not miss, and *italics* for titles of works. Link with [descriptive link text](/research), not "click here".

## Images

Put the image file in the post's folder and refer to it by name:

![Students working together at laptops](./cover.jpg)

Every image needs alternative text in the square brackets that describes what it shows.

## Code

Inline code looks like `npm run dev`. Blocks use three backticks and a language name:

```python
def greet(name: str) -> str:
    return f"Hello, {name}"
```

## Tables

| Programme | Length | Format |
| --- | --- | --- |
| Short course | 2 days | In person |
| Certificate | 6 weeks | Online |

---

A horizontal rule (three dashes on their own line) separates a closing note from the body.
