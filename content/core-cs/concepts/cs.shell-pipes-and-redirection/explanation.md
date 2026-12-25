The shell can connect programs to each other and to files. A **pipe** (`|`) feeds one program's output into the next program's input, and a **redirect** (`>`, `>>`) sends output into a file instead of the screen.

Why care: one-line shell commands like this are how engineers search logs on servers, and interviewers ask what `|`, `>` and `>>` do.

```bash
$ grep ERROR app.log | wc -l     # count lines that contain ERROR
2
$ grep ERROR app.log > errors.txt    # save matches, replacing the file
$ grep ERROR app.log >> errors.txt   # add matches to the end
$ wc -l < errors.txt
4
$ grep ERROR missing.log > out.txt
grep: missing.log: No such file or directory
$ echo $?
2
```

`grep` prints the lines that contain a word; `wc -l` counts lines.

Every program starts with three **file descriptors**: 0 is **stdin** (standard input), 1 is **stdout** (standard output) and 2 is **stderr** (standard error, for error messages). Normally stdout and stderr go to your terminal.

Before it starts the programs, the shell rewires those descriptors:

- `a | b` creates a **pipe**, a small kernel buffer, and connects a's stdout to b's stdin. Both programs run **at the same time**; lines flow through as they are produced.
- `> file` makes the file the program's stdout. The file is **emptied first**, so old contents are lost.
- `>> file` also writes to the file but **appends** to the end.
- `2> file` redirects stderr. That is why the error above still reached the screen: `>` only moved stdout.

Every command ends with an **exit code**, a small number. **0 means success**; anything else means failure. `grep` returns 0 when it finds a match, 1 when it finds none, and 2 on an error like a missing file. The shell stores the last one in `$?`. `make && ./app` runs the second command only if the first exited with 0.

> A pipe connects one command's stdout to the next command's stdin, and both run at once. `>` sends stdout to a file, overwriting it; `>>` appends; `2>` moves stderr. Exit code 0 means success, read with `$?`.
