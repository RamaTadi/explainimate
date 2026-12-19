**Stream processing** is a program that runs all the time over an endless flow of events, updating its results as each event arrives, instead of waiting for a batch to collect.

Why care: "What is stream processing?" and "Stateless vs stateful?" are the opening questions of any streaming interview, and the stateful part is where the real difficulty lives.

**Events and streams.** An **event** is a small record of something that happened, with the time it happened:

```python
{"user": "u1", "type": "buy", "page": "/shoes", "time": "10:00:05"}
```

A **stream** is a sequence of events with no last one: it is **unbounded**. So a stream job never "finishes"; it keeps reading, processing and emitting results.

**Two kinds of operations.**

- **Stateless**: each event is handled on its own. Filter (keep only purchases), reshape (rename fields, convert a currency), parse. Nothing is remembered between events.
- **Stateful**: the answer depends on earlier events. A running count per page, a sum, removing duplicates (which ids have I seen?), joining two streams. The memory the job keeps between events is called its **state**, often a small table such as page to count.

```python
counts = {}                          # state: kept between events
for event in stream:                 # this loop never ends
    if event["type"] != "buy":       # stateless: filter
        continue
    page = event["page"]
    counts[page] = counts.get(page, 0) + 1   # stateful: count
    emit(page, counts[page])
```

**Why state is the hard part.** If the job crashes and restarts with empty memory, the filter still works, because it never needed history. The count starts again from zero and every number it emits is wrong. So stream engines save the state regularly to durable storage, together with the position they had reached in the input, and restore both after a restart. This saving is called **checkpointing**.

State can also grow without limit, for example one counter per user forever. Real jobs keep it bounded, usually by counting within time windows or expiring old keys.

**Rule of thumb.** Stateless steps are easy: scale them out and restart anywhere. Every stateful step needs answers to "where is the state kept, how big can it get, and how is it restored?"

> Stream processing runs continuously over an unbounded stream of events. Stateless operations like filters handle each event alone; stateful ones like counts, deduplication and joins keep state between events, which must be checkpointed with the input position so a restart doesn't reset results.
