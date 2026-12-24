'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones: wrapper (timed) accent · original function info · arguments warning · result success · missing return danger
 */

const TIMED = 'def timed(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        result = func(*args, **kwargs)\n        took = time.perf_counter() - start\n        print(f"{func.__name__}: {took:.1f} s")\n        return result\n    return wrapper';
const USE = '@timed\ndef add_up(nums):\n    time.sleep(0.2)\n    return sum(nums)\n\nprint(add_up([3, 4, 5]))';
const LX = 480;
const LY = 455;
const WX = 640;
const FX = 850;
const CALL: [number, number] = [385, 648];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 9;
  const wrapped = s >= 1;
  const running = c.during(3, 8);

  return (
    <>
      <SceneTitle sub="measure a function without editing it">Write a timing decorator</SceneTitle>
      <CodeBlock x={40} y={125} w={760} lineH={30} code={TIMED} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [3, 9], 3: [3], 4: [4], 5: [5], 7: [6, 7], 8: [8], 9: [8], 10: [] })} highlightTone={trap ? 'danger' : 'accent'} />
      <CodeBlock x={40} y={462} w={410} lineH={33} code={USE} focus highlight={c.pick<number[]>({ 0: [2, 3, 4], 1: [1], 3: [6], 4: [], 5: [3, 4], 7: [], 8: [6], 10: [] })} />

      <Swimlane x={LX} y={LY} w={490} h={205} tone={trap ? 'danger' : 'accent'} title="wrapper" active={running} show={wrapped} delay={s === 1 ? 0.5 : 0} />
      <Label x={LX + 472} y={LY + 34} anchor="end" size="sm" mono tone="accent" weight={650} show={s >= 2} delay={s === 2 ? 0.6 : 0}>add_up</Label>
      <Box x={FX} y={575} w={200} h={110} label="original" sub="sum(nums)" tone="info" fill={c.during(5, 6) ? 'soft' : 'surface'} labelSize="sm" />
      <Label x={FX} y={488} size="sm" mono tone="info" weight={650} show={s === 0}>add_up</Label>

      <Box x={WX - 30} y={550} w={210} h={46} label="clock: started" labelSize="sm" tone="muted" show={c.during(4, 6)} delay={s === 4 ? 0.4 : 0} />
      <Box x={WX - 30} y={550} w={210} h={46} label="took: 0.2 s" labelSize="sm" tone="accent" fill="soft" show={c.during(7, 8)} delay={s === 7 ? 0.4 : 0} />
      <Box x={WX - 30} y={614} w={210} h={46} label="args: [3, 4, 5]" labelSize="sm" tone="warning" show={c.during(3, 5)} delay={s === 3 ? 1.4 : 0} />
      <Box x={WX - 30} y={614} w={210} h={46} label="result: 12" labelSize="sm" tone="success" fill="soft" show={c.during(6, 9)} delay={s === 6 ? 1.6 : 0} />

      {s === 3 && <Travel path={[CALL, [WX - 30, 614]]} label="[3, 4, 5]" tone="warning" delay={0.3} duration={1.1} absorb />}
      {s === 5 && <Travel path={[[WX - 30, 614], [FX, 575]]} label="[3, 4, 5]" tone="warning" delay={0.3} duration={1.1} absorb />}
      {s === 6 && <Travel path={[[FX, 575], [WX - 30, 614]]} label="12" tone="success" delay={0.5} duration={1.1} absorb />}
      {s === 8 && <Travel path={[[WX - 30, 614], CALL]} label="12" tone="success" delay={0.3} duration={1.1} absorb />}
      {trap && <Travel path={[[WX - 30, 614], CALL]} label="None" tone="danger" delay={0.3} duration={1.1} absorb />}

      <Label x={LX} y={708} anchor="start" size="sm" tone="faint" show={s >= 7}>prints</Label>
      <Label x={LX + 85} y={708} anchor="start" size="sm" mono tone="accent" show={s >= 7} delay={s === 7 ? 1.2 : 0}>add_up: 0.2 s</Label>
      <Label key={trap ? 'none' : 'twelve'} x={LX + 320} y={708} anchor="start" size="sm" mono weight={700} tone={trap ? 'danger' : 'success'} show={s >= 8} delay={s === 8 || trap ? 1.5 : 0}>{trap ? 'None' : '12'}</Label>
      <Label x={LX + 5} y={708} anchor="start" size="sm" mono tone="accent" show={c.during(1, 2)}>add_up = timed(add_up)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Write a decorator that times a function',
  steps: [
    { caption: '`add_up` is a slow function. The `sleep` pretends to be hard work. We want its time printed on every call, without touching its code.' },
    { caption: 'A **decorator** takes a function and returns a new one. Writing `@timed` above `add_up` means `add_up = timed(add_up)`. The original goes in as `func`.', duration: 9000 },
    { caption: '`timed` builds a new function, `wrapper`, around the original and returns it. From now on the **name `add_up` means the wrapper**.', duration: 8500 },
    { caption: 'So this call lands in the wrapper. `*args, **kwargs` accept **any** arguments, here one list.', duration: 7000 },
    { caption: 'First, note the time. `perf_counter` is a clock made for measuring short durations.', duration: 6000 },
    { caption: 'Then run the original function with the same arguments.', duration: 5500 },
    { caption: 'It works for 0.2 seconds and returns 12. The wrapper keeps that in `result`.', duration: 6000 },
    { caption: 'Now minus start gives the duration. Print it with the function\'s name.', duration: 6000 },
    {
      caption: '`return result` hands the 12 back to the caller, exactly as the original would have done.',
      duration: 6500,
      checkpoint: {
        prompt: 'The time is printed. What must the wrapper still do?',
        options: ['Nothing, it is finished', 'Return the result', 'Call func again'],
        answer: 1,
        explanation: 'The caller is waiting for the value of add_up([3, 4, 5]). Only the wrapper can pass it on.',
      },
    },
    { caption: 'The classic mistake is to leave out line 8. The time still prints, but the caller gets **None** instead of 12.', duration: 8000 },
    { caption: 'In the interview: the wrapper takes any arguments, runs the original in between, and **returns its result**. `functools.wraps` keeps the original name.' },
  ],
  Scene,
});
