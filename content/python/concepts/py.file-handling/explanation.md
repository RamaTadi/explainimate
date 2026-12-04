To use a file, you **open** it. `open()` gives back a **file object**: your program's connection to the file on disk. You read from it or write to it, and close it when you are done.

Why care: "how do you read a file line by line?" and "what do the modes `r`, `w` and `a` mean?" are classic first questions, and mixing up `w` and `a` is a classic way to wipe a file.

```python
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

If `notes.txt` holds three lines, this prints `milk`, `eggs`, `bread`.

**Reading line by line.**
- `open("notes.txt")` opens the file for reading and binds the file object to `f`.
- `for line in f` hands out **one line at a time**. Even a huge file never has to fit in memory at once.
- Each line keeps its **newline character** at the end: the first `line` is `"milk\n"`. `strip()` removes it.
- `with` closes the file automatically when the block ends, even if an error happens. That is the usual way to open files; the next lesson shows how it works.
- `encoding="utf-8"` says how the text is stored as bytes on disk. UTF-8 is the standard choice; naming it avoids surprises on different computers.

To get the whole file as one string, use `f.read()` instead of the loop.

**The mode decides what happens to existing content.** It is the second argument:

```python
open("notes.txt", "r")   # read (the default); the file must exist
open("notes.txt", "w")   # write: EMPTIES the file first
open("notes.txt", "a")   # append: adds to the end
```

- **`"r"`** only reads. A missing file raises `FileNotFoundError`.
- **`"w"`** creates the file if needed, and if it already exists **erases everything in it** before you write.
- **`"a"`** creates the file if needed, and keeps what is there; every write goes to the end.

Writing uses `f.write("tea\n")`. It does not add a newline for you.

> "`open()` returns a file object; looping over it reads one line at a time, newline included. Mode `r` reads, `w` empties the file and writes, `a` appends. I use `with open(...)` so the file is always closed."
