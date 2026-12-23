Disks and network cards are slow compared to the CPU. Three tricks keep that slowness from wasting it: **DMA**, **buffering** and **caching**.

Why care: "what is DMA?" and "what is buffering?" are common questions, and these ideas explain why a few large reads beat many tiny ones.

**DMA** (direct memory access) means a device's controller copies data straight into memory without the CPU moving each piece.

Without DMA, the CPU itself copies the data: read a small piece from the device, store it into RAM, repeat. It is busy for the whole transfer. That is called **programmed I/O**.

With DMA:

1. The CPU gives the DMA controller one command: "copy this disk block into the buffer at this address in RAM".
2. The controller moves the data into RAM on its own. Meanwhile the CPU runs other programs.
3. When the whole block has arrived, the device raises **one interrupt**. The CPU briefly runs the handler, which wakes the process that was waiting for the data.

So the CPU pays for a short setup and one interrupt, not for the whole copy.

**Buffering.** A **buffer** is an area of memory where data waits on its way in or out. It also lets you batch: many small writes are collected in memory and sent in one large system call.

```python
with open("log.txt", "w") as f:
    for i in range(1000):
        f.write("line\n")   # goes into a memory buffer
```

Traced on Linux, this made **one** `write` system call. Writing each line with `os.write` on the descriptor made 1000. Every system call and every device operation has a fixed cost, so fewer and larger is cheaper. The trade-off: buffered data is not on disk until it is **flushed**, so a crash can lose it.

**Caching.** The kernel keeps recently read disk blocks in RAM. The second time you read the same file, it is served from memory and the disk is not touched at all.

> With DMA the CPU sets up a transfer, a controller copies the data into memory, and one interrupt signals completion, so the CPU stays free. Buffering batches small I/O into large operations, and caching keeps recent disk blocks in RAM.
