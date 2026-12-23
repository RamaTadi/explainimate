A **file system** is the part of the operating system that organises a disk into files and folders. Each file is really three separate pieces, and that split explains hard and soft links.

Why care: "what is an inode?" and "hard link vs soft link?" are common Linux interview questions. The answer also explains why deleting a file sometimes does not free its space.

**The three pieces:**

- **Data blocks**: fixed-size chunks of the disk that hold the file's bytes.
- **Inode** (index node): a record with everything about the file *except its name*: owner, permissions, size, a **link count**, and where its data blocks are. Each inode has a number.
- **Directory**: a folder is just a table that maps names to inode numbers.

So `a.txt` is only a name pointing at, say, inode 42.

**Links in action:**

```text
$ echo hi > a.txt
$ ln a.txt hard.txt       # hard link
$ ln -s a.txt soft.txt    # soft (symbolic) link
$ rm a.txt
$ cat hard.txt
hi
$ cat soft.txt
cat: soft.txt: No such file or directory
```

A **hard link** adds a second directory entry pointing at the **same inode**. Both names are equally real; neither is "the original". The inode's link count goes from 1 to 2.

A **soft link** is a separate tiny file with its own inode. Its content is just a path, `a.txt`. Opening it makes the system follow that path.

`rm` removes a *name*, not the file. After `rm a.txt`, inode 42 still has one name, `hard.txt`, so its data survives. But `soft.txt` still points at the path `a.txt`, which no longer exists. It is now a **dangling link**.

The data is freed only when the link count reaches 0 and no running program still has the file open.

**Trade-offs:** hard links must stay on the same file system, because inode numbers are only unique within one, and usually cannot point to directories. Soft links can point anywhere, including directories and other disks, but break when the target moves.

> An inode stores a file's metadata and data locations, but not its name; directories map names to inodes. A hard link is another name for the same inode; a soft link is a file holding a path, and it dangles if that path is deleted.
