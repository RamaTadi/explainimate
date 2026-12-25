A **JIT compiler** (just-in-time compiler) turns the busiest parts of a program into machine code *while the program is running*. Java uses one, on top of **bytecode**.

Why care: "Is Java compiled or interpreted?" is a classic question, and the honest answer, "both", needs this idea.

**Step 1: bytecode, ahead of time.** The `javac` compiler turns Java source into bytecode, stored in `.class` files. Bytecode is a compact set of instructions for the **JVM** (Java virtual machine), a program that acts like a CPU, not for any real chip. So the same bytecode runs on any machine that has a JVM.

**Step 2: interpret, and count.** When the program starts, the JVM interprets the bytecode: it reads each instruction and carries it out. That starts at once, but is slower than running machine code directly. Meanwhile the JVM counts how often each method runs.

```java
setup();                  // runs once
for (int i = 0; i < 1_000_000; i++) {
    total = add(total, i);   // runs a million times: "hot"
}
```

**Step 3: compile the hot code.** When a method like `add` passes a limit, it is **hot**. The JIT compiler translates its bytecode into real machine code and keeps it in memory. From then on, calls to `add` run that machine code directly, which is much faster. `setup` stays interpreted: compiling code that runs once would cost more than it saves.

Why not compile everything at start-up? Compiling takes time and memory, and most of a program's time is usually spent in a small part of its code. A JIT spends compile effort only where it pays back. It can also use what it has seen while running, such as which branches are actually taken, to make that machine code faster.

The visible effect is **warm-up**: a Java program is slower in its first moments, then speeds up as its hot code gets compiled. JavaScript engines in web browsers work the same way.

> Java is both: javac compiles source to bytecode ahead of time, then the JVM interprets that bytecode and its JIT compiler turns frequently run methods into machine code at run time. That is why Java programs warm up.
