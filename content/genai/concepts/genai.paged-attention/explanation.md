**PagedAttention** stores the KV cache in small fixed-size blocks that are handed out only when a request needs them, instead of one big reserved region per request.

Why care: "Why does the KV cache waste memory, and how does paging fix it?" is a common LLM-serving question.

**The problem: reserving for the worst case.** Each request's KV cache grows by one entry per token, and nobody knows the final length. A simple server therefore reserves one **contiguous** region (one unbroken stretch of memory) per request, big enough for the maximum length.

- Most answers are much shorter than the maximum, so most of each reservation sits **reserved but empty**.
- When requests finish, they leave holes of different sizes. A new request may not fit in any single hole even when the total free memory is large. This is **fragmentation**.

In the lesson's example, 11 of 16 memory blocks sit unused, yet a third request cannot fit.

**The fix: pages**, the same idea operating systems use for ordinary program memory.

1. Split the KV-cache memory into small **blocks** of equal size, each holding the keys and values of, say, 16 tokens.
2. A request gets a new block only when its last one is full.
3. Its blocks can sit **anywhere** in memory. A per-request **block table** records which physical block holds its 1st, 2nd, 3rd block of tokens.
4. Attention follows the block table to read them in order.

```text
block table      A: [0, 3]     B: [1, 2, 5]     C: [4, 6]
memory blocks    0:A  1:B  2:B  3:A  4:C  5:B  6:C  7: free ...
```

**What it buys.** The only waste is the unfilled part of each request's last block: less than one block per request. Any free block fits any request, so fragmentation disappears. In the example, five requests now fit where two did before. More requests in memory means bigger batches and higher throughput.

**A bonus: sharing.** Requests that start with the same prompt, such as one long system prompt, can point their block tables at the same blocks instead of storing copies.

> A naive server reserves contiguous KV-cache space for the maximum length, wasting most of it and fragmenting memory. PagedAttention allocates small fixed-size blocks on demand and tracks them in a per-request block table, so waste is under one block per request and many more requests fit in a batch.
