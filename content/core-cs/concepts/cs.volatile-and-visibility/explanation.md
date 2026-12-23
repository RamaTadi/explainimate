**Visibility** is the question "when does a write by one thread become visible to another?" The surprising answer: without a rule that forces it, maybe late, maybe out of order, maybe never.

Why care: a program that stops a worker thread with a simple flag can hang forever, and "what does `volatile` do?" is a common follow-up in Java and C# interviews.

Thread A prepares data and then raises a flag. Thread B waits for the flag (Java-style code):

```java
int data = 0;
boolean done = false;

// thread A
data = 42;
done = true;

// thread B
while (!done) { }    // may spin forever
print(data);         // may even print 0
```

Why it breaks: for speed, each CPU core keeps **private copies** of values it is working on, in its registers and in a buffer of writes not yet sent out. The compiler helps too: it sees the loop never changes `done`, so it may read `done` once and loop on that old value forever. And writes are allowed to reach other cores in a different order than they were made. So B might see `done = true` before `data = 42` and print 0.

The fix in Java and C# is to declare the flag **`volatile`**:

```java
volatile boolean done = false;
```

That gives two guarantees:

- **Visibility:** every read of `done` fetches the latest value, and every write is published to other threads.
- **Ordering:** everything A wrote before writing `done` is visible to a thread that reads `done` as true. So B prints 42.

`volatile` does **not** make compound operations atomic. `count++` on a volatile field is still read, add, write, and two threads can still lose an update. Use a lock or an atomic counter for that.

Two cautions. In C and C++, `volatile` is meant for hardware devices and gives no thread guarantees; use `std::atomic` there. And in every language, locks give visibility too: everything a thread wrote before releasing a lock is visible to the next thread that takes it. In Python, use `threading.Event` or a lock for flags like this.

> Without synchronisation, a thread may see another's write late, never, or out of order. In Java and C#, `volatile` makes each write visible and keeps earlier writes ordered, but `count++` is still not atomic; locks and atomics also guarantee visibility.
