**Segmentation** splits a program's memory into pieces that match its natural parts, such as the code, the heap and the stack. Each piece, a **segment**, can be a different size and sits in RAM as one unbroken block.

Why care: "Paging vs segmentation?" is a common OS question, and segmentation explains where the error name "segmentation fault" comes from.

**Addresses are (segment, offset)**

With segmentation, the program names memory as a pair: which segment, and the **offset**, the distance from the start of that segment. "Byte 120 of the stack" is `(stack, 120)`.

**The segment table**

For each process, the operating system (OS) keeps a **segment table**. Each row describes one segment:

```text
segment   base   limit   rights      (illustrative numbers)
code      2000   1200    read, run
heap      6000    800    read, write
stack     4000    500    read, write
```

- **base**: where the segment starts in physical RAM.
- **limit**: how long the segment is.
- **rights**: what the program may do there. Code is usually read-only, so a bug cannot overwrite it.

**Translation: check, then add**

For every access, the hardware looks up the segment's row and:

1. checks `offset < limit` and that the access is allowed;
2. computes physical address = `base + offset`.

```text
(stack, 120) -> 120 < 500, so 4000 + 120 = 4120
(heap, 900)  -> 900 >= 800, so trap to the OS
```

A **trap** is a forced jump into the OS. For an out-of-range access, the OS usually ends the program with a **segmentation fault**.

**Segmentation vs paging**

- Segments follow the program's structure, so protecting or sharing a whole part (say, a read-only code segment) is natural. Pages are fixed-size chunks that ignore structure.
- Segments vary in size. As they come and go, free RAM breaks into gaps between them: **external fragmentation**. Pages are all the same size, so any free frame fits any page.
- Paging wastes a little inside the last page (internal fragmentation); segmentation does not.

Most modern systems rely on paging, but the segment idea lives on in the names of memory regions and in "segfault".

> Segmentation splits memory into variable-size segments like code, heap and stack. A segment table gives each a base and limit: the hardware checks offset < limit, then adds the base. It matches program structure but suffers external fragmentation, unlike paging.
