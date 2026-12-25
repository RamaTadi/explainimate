Every row needs an ID that no other row will ever have. On one database, **auto-increment** does this: the database keeps a counter and hands out 1, 2, 3. Once rows are created on many servers, that breaks.

Why care: "why can't each server just use auto-increment?" is the opening question of every ID design, including the URL shortener.

**The problem.** Each shard has its own counter. Shard 1 issues order 1, 2, 3. So do shards 2 and 3. Now three different orders share ID 1, and anything that looks orders up by ID gets the wrong one.

**Option 1: a UUID** (universally unique identifier), a 128-bit random value such as `10ad84b9-2a9d-475c-…`. Each server makes its own and collisions are practically impossible. But it is long, and random, so it is not sorted by time.

**Option 2: a Snowflake-style ID.** Build one 64-bit integer from three parts, each in its own bits:

- **time**: milliseconds since a chosen start date, in the high bits;
- **machine**: a number unique to each server, in the middle;
- **sequence**: a counter that restarts every millisecond, in the low bits.

```python
def snowflake(ms, machine, seq):
    # << shifts left in binary, making room for the next parts
    return (ms << 22) | (machine << 12) | seq

print(snowflake(1_000_000, 7, 0))  # 4194304028672
print(snowflake(1_000_000, 9, 0))  # 4194304036864
print(snowflake(1_000_000, 7, 1))  # 4194304028673
```

**Why it never repeats.** Two machines in the same millisecond differ in the machine part. One machine making two IDs in the same millisecond differs in the sequence part. A later millisecond makes a bigger time part. No server ever has to ask another.

**Bonus: roughly sorted by time.** Because time sits in the high bits, newer IDs are bigger numbers. You can sort by ID to get creation order, and it fits in a normal integer column.

**The catch:** each server needs a unique machine number, and its clock must not jump backwards, or it could repeat an ID.

> Per-server auto-increment collides. UUIDs are unique without coordination but long and unordered. A Snowflake ID packs time, machine number and a per-millisecond sequence into 64 bits: unique without coordination and roughly time-sorted.
