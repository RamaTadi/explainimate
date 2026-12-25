**Priority scheduling** gives each job a priority number and always runs the most important ready job. In this lesson, a bigger number means more urgent.

Why care: "What is starvation, and how does aging fix it?" and "Preemptive vs non-preemptive?" are classic scheduling questions.

**Preemptive or not.** Say a low-priority job L is running when an urgent job H arrives.

- **Preemptive**: the scheduler takes the CPU from L at once and runs H. L goes back to the ready queue and continues later.
- **Non-preemptive**: H waits until L finishes or blocks. Nothing is interrupted.

Preemptive scheduling reacts quickly to urgent work. Non-preemptive scheduling is simpler but can leave urgent work stuck behind a long job.

**Starvation.** Now imagine urgent jobs keep arriving, one after another (times are illustrative):

| time (ms) | 0–2 | 2–4 | 4–6 | 6–8 | … |
|---|---|---|---|---|---|
| CPU runs | H1 (5) | H2 (5) | H3 (5) | H4 (5) | … |
| L (priority 1) | waits | waits | waits | waits | waits |

L is ready the whole time. It is not stuck on a lock or on input. It simply never wins, because there is always a more urgent job. A ready job that is passed over forever is **starving**. Nothing crashes; one job just never makes progress.

**Aging** fixes it: raise a waiting job's priority the longer it waits. Here L gains +1 for every 2 ms it waits:

| time (ms) | 0 | 2 | 4 | 6 | 8 | 10 |
|---|---|---|---|---|---|---|
| L's priority | 1 | 2 | 3 | 4 | 5 | 6 |

At 10 ms, L's priority of 6 beats the newcomers' 5, so L finally runs. Afterwards its priority returns to normal. Urgent work still usually goes first, but **every job is guaranteed to run eventually**.

Starvation is not deadlock. In a deadlock, jobs wait for each other and nothing moves. With starvation, the system keeps working; one job is always skipped.

> Priority scheduling runs the most important ready job, preemptively or not. If urgent work never stops, low-priority jobs starve; aging raises a job's priority as it waits so it eventually runs.
