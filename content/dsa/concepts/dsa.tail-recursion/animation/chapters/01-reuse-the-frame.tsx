"use client";
import {
  Box,
  CodeBlock,
  Dim,
  Label,
  SceneTitle,
  Swimlane,
  Sweep,
  defineChapter,
  useLessonClock,
  type Tone,
} from "@/lesson";

/*
 * Role tones, kept for the whole lesson:
 *   normal recursion lane info (a waiting frame with work left: info)
 *   tail recursion lane success (its frames and the reused frame)
 *   the running call accent · the base case warning · Python's overflow danger
 */

const NORMAL = `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)`;

const TAIL = `def fact(n, a=1):
    if n <= 1:
        return a
    return fact(n - 1, a * n)`;

const LOOP = `def fact(n, a=1):
    while n > 1:
        a = a * n
        n = n - 1
    return a`;

// calls of the tail version: (n, a) — a holds the product so far
const TAILCALLS: [number, number][] = [
  [4, 1],
  [3, 4],
  [2, 12],
  [1, 24],
];

const LX = 255;
const RX = 745;
const BASE = 690;
const ROW = 60;

function FrameRow({
  x,
  y,
  name,
  note,
  tone,
  noteTone,
}: {
  x: number;
  y: number;
  name: string;
  note: string;
  tone: Tone;
  noteTone: Tone;
}) {
  return (
    <Box x={x} y={y} w={430} h={48} tone={tone} fill="soft">
      <Label x={-200} y={0} anchor="start" size="sm" mono>
        {name}
      </Label>
      <Label x={200} y={0} anchor="end" size="sm" mono tone={noteTone}>
        {note}
      </Label>
    </Box>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showLanes = s <= 5;

  return (
    <>
      <SceneTitle sub="a call that is the very last thing the function does">
        Tail recursion
      </SceneTitle>

      <Swimlane
        x={20}
        y={130}
        w={470}
        h={600}
        title="normal recursion"
        tone="info"
        active={s === 1}
        dim={s >= 2 && s <= 4}
        show={showLanes}
      />
      <Swimlane
        x={510}
        y={130}
        w={470}
        h={600}
        title="tail recursion"
        tone="success"
        active={s >= 2 && s <= 5}
        dim={s === 1}
        show={showLanes}
      />
      <CodeBlock
        x={30}
        y={180}
        w={450}
        lineH={38}
        lineNumbers={false}
        code={NORMAL}
        highlight={s === 0 || s === 1 ? [4] : []}
        show={showLanes}
      />
      <CodeBlock
        x={520}
        y={180}
        w={450}
        lineH={38}
        lineNumbers={false}
        code={TAIL}
        highlight={s === 0 || s === 2 ? [4] : []}
        show={showLanes}
      />
      <Label x={LX} y={385} size="sm" tone="info" show={s === 0} delay={0.6}>
        multiply after the call returns
      </Label>
      <Label x={RX} y={385} size="sm" tone="success" show={s === 0} delay={1.2}>
        the call is the last action
      </Label>

      {/* normal: every frame waits with work left */}
      <Dim when={s >= 2 && s <= 4}>
        <Sweep
          values={s === 1 ? [0, 4] : [s >= 1 ? 4 : 0]}
          duration={3}
          delay={0.5}
          ease="linear"
          show={s >= 1 && s <= 5}
        >
          {(v) =>
            [4, 3, 2, 1]
              .slice(0, Math.floor(v + 0.001))
              .map((n, lvl) => (
                <FrameRow
                  key={`n${n}`}
                  x={LX}
                  y={BASE - lvl * ROW}
                  name={`fact(${n})`}
                  note={n === 1 ? "return 1" : `waits: ${n} × ?`}
                  tone={n === 1 ? "warning" : "info"}
                  noteTone={n === 1 ? "warning" : "muted"}
                />
              ))
          }
        </Sweep>
        <Label
          x={LX}
          y={BASE - 4 * ROW}
          size="sm"
          tone="info"
          show={s === 1}
          delay={3.6}
        >
          4 frames, each with work left
        </Label>
      </Dim>

      {/* tail: frames that only pass the answer back (step 2), then ONE reused frame (step 3) */}
      <Sweep
        values={s === 2 ? [0, 4] : [s === 5 ? 4 : 0]}
        duration={3}
        delay={0.5}
        ease="linear"
        show={s === 2 || s === 5}
      >
        {(v) =>
          TAILCALLS.slice(0, Math.floor(v + 0.001)).map(([n, a], lvl) => (
            <FrameRow
              key={`t${n}`}
              x={RX}
              y={BASE - lvl * ROW}
              name={`fact(${n}, ${a})`}
              note={
                n === 1
                  ? `return ${a}`
                  : s === 5
                    ? "still kept"
                    : "nothing left"
              }
              tone={s === 5 ? "danger" : n === 1 ? "warning" : "success"}
              noteTone={s === 5 ? "danger" : n === 1 ? "warning" : "faint"}
            />
          ))
        }
      </Sweep>
      <Label
        x={RX}
        y={BASE - 4 * ROW}
        size="sm"
        tone="success"
        show={s === 2}
        delay={3.6}
      >
        each frame just hands back the answer
      </Label>

      <Sweep
        values={s === 3 ? [0, 3] : [3]}
        duration={3.6}
        delay={0.6}
        ease="inOut"
        show={s === 3}
      >
        {(v) => {
          const k = Math.round(v);
          const [n, a] = TAILCALLS[k]!;
          return (
            <>
              <Box
                x={RX}
                y={560}
                w={430}
                h={120}
                label={`one frame:  n = ${n}   a = ${a}`}
                sub={
                  k === 3
                    ? "base case: return 24"
                    : "overwrite n and a, jump to the top"
                }
                labelSize="sm"
                mono
                tone={k === 3 ? "warning" : "accent"}
                fill="soft"
                glow={k === 3}
                glowTone="success"
              />
              <Label x={RX} y={460} size="sm" tone="success">
                the stack never grows: O(1) space
              </Label>
            </>
          );
        }}
      </Sweep>

      <CodeBlock
        x={520}
        y={420}
        w={450}
        lineH={38}
        lineNumbers={false}
        code={LOOP}
        highlight={[2, 3, 4]}
        show={s === 4}
        delay={0.3}
      />
      <Label x={RX} y={680} size="sm" tone="success" show={s === 4} delay={1}>
        the same thing, written as a loop
      </Label>
      <Label
        x={RX}
        y={BASE - 4 * ROW - 10}
        size="sm"
        tone="danger"
        show={s === 5}
        delay={3.6}
        wrap={420}
      >
        Python keeps every frame: big n gives RecursionError
      </Label>

      {/* summary */}
      <Box
        x={500}
        y={250}
        w={860}
        h={84}
        label="tail call = nothing left to do after the call returns"
        labelSize="md"
        tone="success"
        fill="soft"
        show={s >= 6}
      />
      <Box
        x={500}
        y={380}
        w={860}
        h={84}
        label="tail-call optimisation reuses the frame: O(1) stack, like a loop"
        labelSize="sm"
        tone="accent"
        fill="soft"
        show={s >= 6}
        delay={0.4}
      />
      <Box
        x={500}
        y={510}
        w={860}
        h={84}
        label="Python does not optimise it: write the loop yourself"
        labelSize="sm"
        tone="danger"
        fill="soft"
        show={s >= 6}
        delay={0.8}
      />
    </>
  );
}

export default defineChapter({
  title: "Reuse the frame",
  steps: [
    {
      caption:
        "Two ways to write factorial. On the left, the multiplication `n * …` happens **after** the recursive call returns. On the right, the recursive call is the very last action: a **tail call**. Its extra argument `a` carries the product so far.",
      duration: 12000,
    },
    {
      caption:
        "Normal recursion: `fact(4)` must keep its 4 until `fact(3)` answers, so its stack frame waits with work left. Four calls stack four waiting frames.",
      duration: 9000,
    },
    {
      caption:
        "Tail recursion: `fact(4, 1)` calls `fact(3, 4)`, then `fact(2, 12)`, then `fact(1, 24)`, which returns 24. The multiplying is done **before** each call, so the frames below have nothing left to do but hand the answer back.",
      duration: 12000,
    },
    {
      caption:
        "A frame with nothing left to do is not needed any more. A language with **tail-call optimisation** reuses that one frame: it overwrites n and a and jumps back to the top. n and a go 4, 1 → 3, 4 → 2, 12 → 1, 24, and the stack never grows.",
      duration: 13000,
      checkpoint: {
        prompt:
          "The frames under fact(1, 24) have nothing left to do. What could the language do instead of keeping them?",
        options: [
          "Keep them anyway, it has to",
          "Reuse one frame for every call",
          "Run the calls in parallel",
        ],
        answer: 1,
        explanation:
          "Nothing in the old frame is needed after the tail call, so the next call can overwrite it. That is tail-call optimisation: one frame, O(1) stack space.",
      },
    },
    {
      caption:
        "Overwriting n and a and jumping back to the top is exactly a `while` loop. Tail recursion is a loop written as recursion.",
      duration: 8000,
    },
    {
      caption:
        "But **Python does not optimise tail calls**. It still pushes a frame for every call, tail call or not, so `fact(5000)` raises `RecursionError` here too. Some languages, such as Scheme, guarantee the optimisation.",
      duration: 11000,
    },
    {
      caption:
        "Interview answer: a tail call is the last thing a function does, so its frame has nothing left to do. Tail-call optimisation reuses that frame, giving O(1) stack space like a loop. Python does not do it, so for deep recursion in Python I write the loop.",
      duration: 12000,
    },
  ],
  Scene,
});
