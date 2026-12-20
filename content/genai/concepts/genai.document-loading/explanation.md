**Loading** is the first stage of a RAG pipeline: turning PDFs, web pages and other files into **clean text** that can be chunked and embedded. Whatever loading mangles, retrieval can never find.

Why care: "how do you ingest PDFs and web pages?" and "what breaks with tables?" come up in every RAG design interview.

**What goes wrong with a naive PDF extract.** A PDF stores text as pieces placed on a page, not as paragraphs. Pull the text out blindly and you get:

- **Headers and footers on every page**: "ACME Handbook" and "Page 3" appear hundreds of times, sometimes in the middle of a sentence.
- **Mixed-up columns**: two columns read line by line, alternating.
- **Flattened tables**: "Plan Days Basic 18 Pro 25". Which number belongs to Pro? The column names are lost.

**Clean it up.**

1. **Drop repeated boilerplate**: lines that appear on every page, and page numbers.

```python
from collections import Counter

pages = [
    "ACME Handbook\nNew staff get 18 days.\nPage 1",
    "ACME Handbook\nUnused days carry over.\nPage 2",
]
lines = [ln for p in pages for ln in p.split("\n")]
counts = Counter(lines)
clean = [ln for ln in lines
         if counts[ln] < len(pages)
         and not ln.startswith("Page ")]
print(clean)
# ['New staff get 18 days.', 'Unused days carry over.']
```

2. **Write each table row as labelled text**: "Plan: Pro, Days: 25". Now the fact survives on its own, even inside a small chunk.
3. **Keep reading order and headings**, using an extractor that follows the page layout. For scanned pages, run **OCR** (optical character recognition), which reads text from an image.
4. **For web pages**, keep the main article and its headings; strip menus, cookie banners, ads and footer links.
5. **Keep metadata**: source file or URL, page, section heading, date. It lets answers cite their source and lets search filter by it.

Before indexing thousands of files, read a sample of the cleaned text yourself. It is the cheapest check in the whole pipeline.

> "I turn every source into clean text with metadata: drop repeated headers, footers and page numbers, keep reading order and headings, write each table row as labelled text, and strip page chrome from web pages. Retrieval can only find what loading kept intact."
