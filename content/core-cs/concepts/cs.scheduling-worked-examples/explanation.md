A scheduling problem gives a table of jobs and asks for the average waiting or turnaround time. The method never changes: **draw the Gantt chart, then fill in the table**.

Why care: "Calculate the average waiting time for FCFS, SJF and round robin" is a staple of campus tests.

A **Gantt chart** is one strip of time showing which job holds the CPU when. Take these jobs (times are illustrative):

| job | arrives | burst |
|---|---|---|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 1 |

The **burst** is the CPU time a job needs. Then, per job:

- **finish**: read it off the Gantt chart.
- **turnaround = finish − arrival**.
- **waiting = turnaround − burst**: time spent ready but not running.

**FCFS** (first come, first served) runs in arrival order: P1 0–5, P2 5–8, P3 8–9.

| job | finish | turnaround | waiting |
|---|---|---|---|
| P1 | 5 | 5 | 0 |
| P2 | 8 | 7 | 4 |
| P3 | 9 | 7 | 6 |

Average waiting = (0 + 4 + 6) / 3 ≈ 3.33 ms.

**Non-preemptive SJF** (shortest job first) picks the shortest *ready* job whenever the CPU frees up. At 0 only P1 has arrived, so P1 runs to 5. At 5, P3 (1 ms) beats P2 (3 ms): P3 5–6, P2 6–9. Waits are 0, 5 and 3, so the average is ≈ 2.67 ms.

**Round robin** with a 2 ms quantum: P1 0–2, P2 2–4, P3 4–5, P1 5–7, P2 7–8, P1 8–9. A job that arrives during a slice joins the queue ahead of the job being preempted. Waits are 4, 4 and 2, so the average is ≈ 3.33 ms. But every job starts within 2 ms of arriving: the best response time.

Two habits avoid most mistakes:

- Only jobs that have **arrived** can be picked. SJF could not pick P3 at time 0.
- Check the chart: if the CPU never sits idle, the last finish time equals the sum of the bursts (5 + 3 + 1 = 9).

> Draw the Gantt chart, read off finish times, then turnaround = finish − arrival and waiting = turnaround − burst. Here SJF gives the lowest average wait, and round robin the best response time.
