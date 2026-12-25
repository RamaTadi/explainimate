A **multilevel feedback queue** (MLFQ) is a scheduler with several ready queues of falling priority. A job moves between them according to how it behaves.

Why care: "What is a multilevel feedback queue?" is a common follow-up after round robin and priority scheduling.

Shortest job first had a catch: the OS cannot know a job's burst (the CPU time it needs) in advance. MLFQ does not ask. It watches what each job does and adjusts.

The rules, with three illustrative levels:

| queue | priority | time slice |
|---|---|---|
| Q0 | highest | 2 ms |
| Q1 | middle | 4 ms |
| Q2 | lowest | run to finish |

1. Always run a job from the **highest non-empty queue**. Within one queue, take turns (round robin).
2. Every new job starts in **Q0**.
3. A job that **uses its whole slice** drops one level. It looks CPU-heavy.
4. A job that **gives up the CPU early**, for example to wait for a key press or a disk read, stays where it is.

Watch two jobs. A text editor runs for 1 ms after each key press, then waits for the next key. It never uses a full slice, so it stays in Q0, and the moment a key arrives it gets the CPU ahead of everything below. A video export computes for seconds at a time. It uses every slice, so it sinks Q0 → Q1 → Q2, where it runs with long slices whenever nothing more urgent is ready.

The result: **interactive jobs get fast response, long CPU-bound jobs get throughput**, and nobody had to say which was which. The scheduler learned it from behaviour, so it behaves much like shortest job first.

One problem remains. If interactive jobs keep Q0 busy forever, the job at the bottom starves (never runs). The fix is a **periodic boost**: every so often, move every job back to Q0. It is a form of aging, and it also lets a job whose behaviour changed climb back up.

> A multilevel feedback queue has several priority queues with growing time slices. New jobs start at the top; using a whole slice moves a job down, giving up the CPU early keeps it up. Interactive jobs stay responsive, CPU-heavy jobs sink, and a periodic boost prevents starvation.
