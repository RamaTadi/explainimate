A computer does not have one kind of memory but a **hierarchy** of them: a few small, very fast ones close to the CPU (the chip that runs instructions) and bigger, slower ones further away.

Why care: "RAM vs storage" and "why is cache faster than RAM?" are standard fresher questions.

From top to bottom:

| level | where | size | keeps data without power? |
|---|---|---|---|
| registers | inside the CPU | a few dozen values | no |
| cache | on the CPU chip | megabytes | no |
| RAM (main memory) | separate chips | gigabytes | no |
| disk or SSD (storage) | separate device | terabytes | yes |

Each step down is **bigger and cheaper, but much slower**. To feel the gap, imagine a register read took 1 second. Then a cache read takes a few seconds, a RAM read about five minutes, and an SSD read about four days. (Rough, illustrative ratios.)

**RAM vs storage.** RAM is **volatile**: it forgets everything when the power goes off. It holds the programs that are running and their data. Storage keeps your files without power, but it is far too slow for the CPU to work from directly, so data is first copied into RAM.

**How a read works.** When the CPU needs a value, it looks in the fastest level first. If the value is not there (a **miss**), it asks the level below, and so on. When the value is found, a copy is placed in the faster levels on the way up. The next time the CPU needs that value, it is a **hit**, served from the cache.

This works because programs keep reusing the same and nearby data, so a small, fast cache can answer most requests.

Why is cache faster than RAM? It sits on the CPU chip, right next to the parts that do the work. It is small, so finding a value is quick, and it is built from faster, more expensive memory cells, which is also why it is small.

> Memory is a hierarchy: registers, cache, RAM, disk. Each level down is bigger and cheaper but much slower; only disk survives power-off. On a miss, data is copied up the levels so repeated use is fast. Cache is fast because it is small, on the chip and built from faster cells.
