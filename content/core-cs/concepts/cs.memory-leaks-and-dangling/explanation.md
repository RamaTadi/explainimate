Three classic memory bugs, all about **pointers**: variables that hold the address of a block of memory, usually on the heap.

Why care: "What is a memory leak?", "Dangling vs null pointer?" and "What causes a segmentation fault?" are standard memory questions, and leaks are a real cause of slow, crashing servers.

C-like code makes the pointers visible:

```c
char *p = malloc(100);
p = malloc(100);   // leak: nothing points at the first block now

char *q = malloc(100);
free(q);
q[0] = 'x';        // dangling: q still holds the freed address

char *r = NULL;    // null: points at nothing, on purpose
r[0] = 'x';        // segmentation fault
```

**Memory leak**: heap memory that is no longer needed but never freed. Overwriting `p` lost the only address of the first block, so it can never be freed. One leak is harmless; a leak inside a loop or a request handler grows until the program slows down or runs out of memory.

Garbage-collected languages still leak. Python frees only objects that nothing refers to, so an object you still refer to but no longer need stays forever:

```python
seen = []
def handle(request):
    seen.append(request)   # never removed: grows forever
```

**Dangling pointer**: a pointer to memory that was already freed. `q` still holds the old address, but that block may now belong to someone else. Writing through `q` can silently corrupt another object, reading can return garbage, and sometimes it crashes. Because the result is **unpredictable**, these bugs are hard to find.

**Null pointer**: a pointer that deliberately points at nothing, written `NULL` (address 0). Using it is also a bug, but a predictable one: it fails at once. That is why many programmers set a pointer to `NULL` right after freeing it.

**Segmentation fault**: the operating system stops a process that touches memory it may not use, such as address 0, memory that was never given to it, or its own read-only code. It is a crash, not a warning.

> A memory leak is heap memory never freed after it stops being needed. A dangling pointer points at freed memory and behaves unpredictably; a null pointer points at nothing and fails at once. A segfault is the OS stopping a process that touches memory it may not use.
