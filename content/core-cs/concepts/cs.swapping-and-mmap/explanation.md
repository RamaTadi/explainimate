RAM and disk can trade places in two directions. **Swapping** moves memory out to disk to free RAM. **Memory mapping** makes a file on disk look like memory.

Why care: "Paging vs swapping?" and "What is mmap?" both come up, and mmap explains how databases and editors open huge files quickly.

**Swapping.** RAM is full and a new program needs room. One process has been idle for an hour. The operating system (OS) copies that idle memory to **swap space**, a reserved area on disk, and hands the freed RAM to the new program. When the idle process is needed again, its memory is copied back in. That copy is why an app you have not touched for a while can stall for a moment when you return to it.

Classic swapping moves a *whole process* at once. **Paging** moves small fixed-size pieces, pages, one at a time, and only the ones needed. Modern systems mostly page individual pages out to swap space, and people often call that "swapping" too.

**Memory-mapped files.** Normally you call `read()` and the OS copies file bytes into a buffer you own. `mmap` instead maps the file into your **address space**, the range of memory addresses your process can use:

```python
import mmap

with open("data.bin", "r+b") as f:
    m = mmap.mmap(f.fileno(), 0)   # map the whole file
    print(m[0:5])                  # b'hello'
    m[0:5] = b"HELLO"              # this changes the file
```

The `mmap` call reads nothing yet. The first time you touch a byte, its page is not in RAM, so a **page fault** happens. The OS loads that page of the file from disk, points your address at it, and the read continues. Further reads of that page are ordinary memory reads: no system call, no extra copy. Writes change the page in RAM, and the OS writes them back to the file later. Two processes that map the same file share the same RAM pages.

> Swapping moves idle memory to swap space on disk to free RAM, classically a whole process at a time, while paging moves single pages. mmap maps a file into the address space so it is read and written like memory, with pages loaded on demand by page faults.
