**CPU scheduling** is the operating system deciding which ready process runs next on a CPU.

Why care: a computer usually has far more ready processes than CPUs. Someone must wait, and the scheduler's choice decides who and for how long. "What is CPU scheduling, and what does it optimise?" opens most scheduling questions.

A **ready** process has everything it needs except the CPU. The **burst** is how much CPU time a job needs. Take three jobs that arrive together, run one after another in arrival order (times are illustrative):

| job | burst | starts | finishes | waited |
|---|---|---|---|---|
| A | 8 ms | 0 | 8 | 0 |
| B | 2 ms | 8 | 10 | 8 |
| C | 1 ms | 10 | 11 | 10 |

A schedule is judged by a few yardsticks:

- **Throughput**: jobs finished per unit of time. Here, 3 jobs in 11 ms.
- **Turnaround time**: arrival to finish, for one job. C's is 11 ms.
- **Waiting time**: time spent ready but not running. It equals turnaround minus burst, so C waited 10 ms to do 1 ms of work.
- **Response time**: arrival to the first moment on the CPU. This is what an interactive user feels as lag.

Two more goals sit beside these: **CPU utilisation** (never leave the CPU idle while work is ready) and **fairness** (no job waits forever).

Now run the same jobs in the order C, B, A. The CPU still finishes all three in 11 ms, so throughput is unchanged. But the waits become 0, 1 and 3 ms: the average drops from 6 ms to about 1.3 ms. **Order does not change the total work; it changes who waits.**

The goals conflict. Always putting short jobs first lowers the average wait but can starve a long job. Switching jobs often improves response time, but each switch costs CPU time. So a scheduler chooses what matters for its workload: batch systems favour throughput and turnaround, interactive systems favour response time.

> CPU scheduling picks which ready process gets the CPU next. It is measured by throughput, turnaround, waiting and response time, plus utilisation and fairness; the goals conflict, so each system picks the ones its workload needs.
