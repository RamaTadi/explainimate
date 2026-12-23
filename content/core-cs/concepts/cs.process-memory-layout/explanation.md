Every running process sees its own range of memory addresses, called its **address space**. The OS lays it out in four regions, always in the same order.

Why care: "Draw the memory layout of a process" is a classic operating-systems question. The same picture explains stack overflows, memory leaks and why local variables vanish when a function returns.

A small C program makes each region visible (Python hides memory, so C-like code is clearer here):

```c
int counter = 0;            // data: a global variable

int main(void) {            // text: compiled instructions
    int x = 5;              // stack: a local variable
    int *p = malloc(100);   // heap: 100 bytes asked for at run time
    counter += x;
    free(p);                // give the heap block back
    return 0;
}
```

From low addresses to high:

- **Text** (also called code): the program's instructions. Fixed size and usually read-only, so a bug cannot overwrite the code.
- **Data**: global and static variables such as `counter`. They exist for the whole run.
- **Heap**: memory requested while the program runs, like `malloc` in C or a new object in Python or Java. A heap block lives until it is freed, no matter which function created it. The heap **grows upward**.
- **Stack**: at the top. Each function call pushes a **stack frame** holding its parameters, its local variables such as `x`, and the return address (where to continue afterwards). When the function returns, its frame is popped. The stack **grows downward**.

Why opposite ends? Heap and stack both change size while the program runs, and nobody knows in advance which will need more. Starting them at opposite ends lets both grow into **one shared free gap**. A runaway stack that hits its limit is a stack overflow; a heap that cannot get more memory makes allocation fail.

In Python and Java you never call `malloc`: every object lives on the heap and the language frees it for you. Function calls still use frames on a stack.

> A process's address space holds text (code), data (globals), the heap (run-time allocations, growing up) and the stack (one frame per function call, growing down). Heap and stack grow toward each other into a shared free gap.
