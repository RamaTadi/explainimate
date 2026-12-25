The **stack** and the **heap** are two memory regions of a process: the stack for short-lived data tied to one function call, the heap for data that must live longer.

Why care: "Stack vs heap? Which is faster, and why?" is one of the most asked memory questions.

```python
def make_list(n):
    count = n          # the name count lives in this call's frame
    items = [0] * n    # the list object is created on the heap
    return items       # the frame is popped; the list survives

def main():
    a = make_list(3)
    print(a)           # [0, 0, 0]

main()
```

**The stack.** Each function call pushes a **stack frame**: its parameters, local names and the return address (where to continue afterwards). Returning pops the frame. So `count` and `items` disappear when `make_list` returns. Frames come and go in strict last-in-first-out order, and each thread has its own small, fixed-size stack.

**The heap.** The list is created on the heap. A heap block stays until it is freed, whichever function created it. That is why the list survives the return: `a` in `main` still refers to it. In C you free heap blocks yourself; Python and Java free them with a garbage collector once nothing refers to them.

**Which is faster?** The stack. Allocating a frame is just moving one marker, the **stack pointer**, by the frame's size. Freeing is moving it back. The heap must search for a free block big enough, record it, and later free it.

| | stack | heap |
|---|---|---|
| holds | frames: locals, return address | objects, run-time-sized data |
| freed | automatically, on return | by `free` or a garbage collector |
| size | small, fixed | large, grows |
| speed | very fast | slower |

**Stack overflow.** Because the stack is small and fixed, runaway recursion (a function calling itself with no end) pushes frames until the limit is hit. A C program crashes; Python stops it first with a `RecursionError`. Running out of heap is different: an allocation fails with an out-of-memory error.

> The stack holds one frame per function call and is freed automatically on return: fast, small, short-lived. The heap holds data that outlives calls or is sized at run time: big and flexible, but slower and must be freed. Too-deep recursion overflows the stack.
