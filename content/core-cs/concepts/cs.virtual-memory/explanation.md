**Virtual memory** gives every process its own private, tidy range of addresses, and lets the operating system (OS) decide, piece by piece, what really sits behind them: a spot in RAM, or a copy on disk.

Why care: "What is virtual memory, and can a program bigger than RAM run?" is asked in nearly every OS interview. The answer is yes, and virtual memory is why.

**The setup**

With paging, a process's memory is cut into **pages**, and RAM into same-size **frames**. Each process has a **page table** that says where each page is. Virtual memory adds one more possibility to each entry: the page may be **not in RAM at all**, but stored on disk.

```text
page  where         (illustrative: 8 pages, RAM holds 4)
0     frame 0
1     disk
2     frame 1
3     disk
...
```

**Why a program bigger than RAM can run**

A program rarely uses all its memory at once, so only the pages it needs right now must be in RAM. The rest wait on disk.

When the program touches a page that is on disk, the hardware stops it and calls the OS. The OS loads that page into a free frame, first moving a page that hasn't been used lately out to disk if RAM is full. It updates the page table, and the program carries on. (The next lessons cover this "page fault" in detail.)

**What else it buys**

- **Isolation**: each process has its own page table, so its addresses can only reach its own frames. Process A's address 1000 and process B's address 1000 are different memory.
- **Sharing**: two page tables can point at the same frame, so a common library sits in RAM once.

**A common mix-up**

Virtual memory is not "using the disk as RAM". The disk area that holds pages (often called **swap**) is one thing virtual memory makes possible. The core idea is the translation: programs use virtual addresses, and the OS controls where each page really is.

The price: reading a page from disk is very slow. If a program constantly needs more pages than RAM can hold, it crawls.

> Virtual memory gives each process its own address space, translated page by page through a page table. Pages in use live in RAM and the rest on disk, so programs can be larger than RAM, stay isolated and share frames safely.
