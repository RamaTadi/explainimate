Python manages memory for you. Every object you create is stored in an area of memory that Python owns, called the **private heap**. Python reserves space there when an object is created and frees it when nothing uses the object any more. You never do either step by hand.

Why care: "How does Python manage memory?" is a common interview question, and the answer explains how a Python program can still use too much memory.

```python
scores = [90, 85, 77]   # Python reserves space for a new list
scores = [100]          # the name moves to another new list;
                        # nothing refers to the old list, so it is freed

def total():
    data = list(range(1000))   # a big list, made inside the call
    return sum(data)

total()   # when the call ends, the name data disappears,
          # and the big list is freed with it
```

**Two parts: names and the heap.** Names live in **frames**: one for the main program, plus one for each function call while it runs. Objects live in the heap. A name is only a reference: an arrow from the frame to an object.

**Creating.** Every time you make an object, Python finds free space in the heap and puts it there.

**Freeing.** An object stays alive while **something refers to it**: a name, or a slot in another object such as a list. When the last reference goes away, Python frees the object, and that space is reused for new objects. In the example, rebinding `scores` drops the last reference to the old list, and ending `total()` removes the only name for `data`. The next lessons show exactly how Python notices this: **reference counting**, plus a **garbage collector** for objects that point at each other.

**Compare C.** There, the programmer must ask for memory and give it back. Forgetting causes a **memory leak**; giving it back too early causes crashes. Python removes both mistakes.

**What is still your job.** Python frees only what is unreachable. If you keep a reference, for example by appending every request to a global list, those objects stay alive forever, and memory keeps growing. Also, freed space usually goes back into Python's own heap for reuse, so the memory the operating system reports may not drop at once.

> "Python stores all objects in a private heap that it manages itself: it allocates space when an object is created and frees it when nothing refers to it any more, using reference counting plus a cycle-detecting garbage collector."
