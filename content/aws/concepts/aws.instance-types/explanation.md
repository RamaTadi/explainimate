An **instance type** is the size and shape of an EC2 virtual server: how many **vCPUs** (virtual CPUs, the processor cores you get) and how much memory. There are many, but the names follow one pattern, and a few families cover most needs.

**Reading a name.** `m5.large`:

- `m` is the **family**: the shape of the machine.
- `5` is the **generation**: newer is usually faster and cheaper for the same work.
- `large` is the **size**.

**The four families to know.** The family mostly decides the **ratio of memory to CPU**:

| family | good for | memory per vCPU |
|---|---|---|
| **m** general purpose | web apps, most services | balanced (about 4 GiB) |
| **c** compute optimised | CPU-heavy work: video encoding, busy APIs | less (about 2 GiB) |
| **r** memory optimised | caches, in-memory databases | more (about 8 GiB) |
| **t** burstable | small, mostly idle apps | small, with bursts |

A **t** instance runs at a low **baseline** CPU and earns **credits** while quiet; it spends them to run faster during short spikes. Great for a test server; a poor fit for steady heavy load, because the credits run out.

Other families exist for special hardware, such as GPUs (graphics processors used for machine learning).

**Sizes double.** Inside a family, each size step doubles vCPUs and memory, and roughly doubles the price:

```
m5.large    2 vCPU    8 GiB
m5.xlarge   4 vCPU   16 GiB
m5.2xlarge  8 vCPU   32 GiB
```

So `c5.2xlarge` and `r5.2xlarge` both have 8 vCPUs, but 16 GiB versus 64 GiB of memory.

**How to pick.**

1. Find the bottleneck: is the app limited by CPU, by memory, or by neither?
2. Choose the matching family; when unsure, start with **m**.
3. Pick a size from an estimate or a load test.
4. Watch real CPU and memory use, then **right-size**: move to a smaller or different type when the numbers show waste or strain.

Paying for an r instance when the app needs CPU wastes money on idle memory, and the app still runs slowly.

> The name reads family, generation, size. m is balanced, c has more CPU per GiB, r has more memory per vCPU, t is cheap and burstable. Each size step doubles CPU and memory. Match the family to the bottleneck, then measure and right-size.
