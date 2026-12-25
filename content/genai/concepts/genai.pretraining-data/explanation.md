**Pretraining data** is the huge pile of text a large language model (LLM) learns from in its first training stage. Its quality sets the ceiling on what the model can know, because the model learns to imitate whatever text it is shown.

Why care: "Where does training data come from?" and "Why does data quality matter?" are common interview questions, and the answers explain several odd model behaviours.

**Where it comes from.** Most of it is a **web crawl**: a program that downloads billions of public web pages. To that, builders add code from public repositories, books, encyclopedias and research papers, and sometimes licensed data.

**Raw crawl is messy.** A typical sample of raw pages contains:

```text
Photosynthesis turns sunlight into sugar.   keep
Home | About | Login | Cart                 menu text, remove
Photosynthesis turns sunlight into sugar.   duplicate, remove
BUY CHEAP PILLS!!! CLICK NOW!!!             spam, remove
Email me: jane@example.com                  personal data, mask
```

**The cleaning pipeline.**
1. **Extract text**: keep the main content of each page, drop menus, ads and buttons.
2. **Remove duplicates**: drop exact and near-identical copies. Repeated text gets memorised word for word and wastes training compute.
3. **Quality filter**: simple rules (too short, too many symbols, repeated lines) plus a small model trained to recognise well-written text. This step removes the most data.
4. **Privacy and safety filter**: mask personal data such as emails and phone numbers, and remove toxic text.
5. **Mix**: combine sources in chosen shares. Adding more code, for example, gives a better coding model.

Most of the raw crawl is thrown away.

**Problems that survive.**
- **Bias**: the web over-represents some languages and viewpoints, and the model absorbs them.
- **Contamination**: benchmark test questions leak into the training text, so test scores look better than the model really is.
- **Copyright and consent**: whether the text may be used is often unclear.
- **Knowledge cutoff**: the data stops at a date, so the model knows nothing after it.

A good engineer's check: read random samples of the data, measure the duplicate rate, and test whether evaluation questions appear in the training text.

> Pretraining data is mostly a web crawl plus code, books and papers. It is cleaned by extracting text, removing duplicates, and applying quality and privacy filters, then mixed in chosen shares. Quality matters because the model learns whatever survives, including bias and leaked test questions.
