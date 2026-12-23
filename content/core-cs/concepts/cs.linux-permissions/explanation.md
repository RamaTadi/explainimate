Linux decides who may read, change or run a file using nine on/off **permission bits** stored with the file, plus the file's owner and group.

Why care: "explain `chmod 755`" is a classic fresher question, and "Permission denied" is one of the first errors you meet on a server.

```bash
$ ls -l deploy.sh
-rw-r--r-- 1 alice dev 120 Dec 23 09:41 deploy.sh
$ chmod 755 deploy.sh
$ ls -l deploy.sh
-rwxr-xr-x 1 alice dev 120 Dec 23 09:41 deploy.sh
```

The file belongs to the user **alice** (its **owner**) and to the **group** `dev`, a named set of users. The string `rwxr-xr-x` is three sets of three bits. The first set is for the owner, the second for members of the group, and the third for **others**, meaning everyone else.

In each set, **r** lets you read the contents, **w** lets you change them, and **x** lets you execute (run) the file as a program. A dash means that bit is off. For a directory, r lets you list the names inside, w lets you add or remove files, and x lets you enter it.

The number form packs each set into one digit by adding **r = 4, w = 2, x = 1**:

- 7 = 4 + 2 + 1 = `rwx`
- 5 = 4 + 0 + 1 = `r-x`
- 4 = `r--`, 6 = `rw-`

So `chmod 755` means owner `rwx`, group `r-x`, others `r-x`: everyone may read and run the script, but only alice may edit it.

When you open a file, the kernel picks **exactly one** set. If you are the owner it uses the owner bits; otherwise, if you are in the file's group, the group bits; otherwise the others bits. If the bit you need is off, you get "Permission denied".

**root** is the superuser: an account that skips these checks entirely. Rather than logging in as root, you prefix one command with **sudo** to run just that command as root, if your account is allowed to.

> Each file has an owner, a group and rwx bits for owner, group and others. In digits r = 4, w = 2, x = 1, so 755 is rwxr-xr-x. root bypasses the checks; sudo runs one command as root.
