'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: brackets ink · current bracket accent · expected closers info · matched success · mismatch danger
 */

const CODE = 'def is_balanced(s):\n    closer = {"(": ")", "[": "]", "{": "}"}\n    expect = []\n    for ch in s:\n        if ch in closer:\n            expect.append(closer[ch])\n        elif not expect or expect.pop() != ch:\n            return False\n    return not expect';
const GOOD = ['[', '{', '}', '(', ')', ']'];
const CROSSED = ['[', '(', ']', ')'];
const CLOSER: Record<string, string> = { '[': ']', '{': '}', '(': ')' };
const X = 60;
const Y = 555;
const SX = 890;
const CELL = 60;
const slotY = (k: number) => 385 - k * 66;
/** Stack after each step: [closer, id]. */
const STACK: Record<number, [string, string][]> = {
  0: [],
  1: [[']', 'a']],
  2: [[']', 'a'], ['}', 'b']],
  3: [[']', 'a']],
  4: [[']', 'a'], [')', 'c']],
  5: [[']', 'a']],
  6: [],
  8: [[']', 'x'], [')', 'y']],
  9: [],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 8;
  const running = c.during(1, 6);
  const chars = trap ? CROSSED : GOOD;
  const i = trap ? 2 : s - 1;
  const ch = chars[i] ?? '';
  const opener = running && ch in CLOSER;
  const closing = running && !opener;
  const stack = c.pick(STACK);
  const target = trap ? 1 : opener ? stack.length - 1 : stack.length;
  const hl: Record<number, Tone> = {};
  if (s === 7 || s === 9) for (let k = 0; k < 6; k++) hl[k] = 'success';
  if (running) hl[i] = closing ? 'success' : 'accent';
  if (trap) hl[2] = 'danger';

  return (
    <>
      <SceneTitle sub="remember which closing bracket must come next">Balanced brackets</SceneTitle>
      <CodeBlock
        x={40} y={125} w={760} lineH={31} code={CODE} focus
        highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 6], 3: [4, 7], 4: [4, 5, 6], 5: [4, 7], 7: [9], 8: [7, 8], 9: [] })}
        highlightTone={trap ? 'danger' : closing || s === 7 ? 'success' : 'accent'}
      />

      <Label x={SX} y={145} size="sm" mono tone="muted" show={s >= 1}>expect</Label>
      <Label x={SX} y={180} size="xs" tone="faint" show={s >= 1}>(top is up)</Label>
      <Box x={SX} y={318} w={94} h={220} dashed tone="faint" fill="none" show={s >= 1} />
      {[0, 1, 2].map((k) => {
        const it = stack[k];
        return <Cells key={k} values={it ? [it[0]] : []} keys={it ? [it[1]] : []} x={SX - CELL / 2} y={slotY(k)} cell={CELL} indices={false} highlight={{ 0: trap && k === 1 ? 'danger' : 'info' }} stagger={0} delay={running ? 1.5 : 0} />;
      })}

      <Cells key={trap ? 'trap' : 'main'} values={chars} x={X} y={Y} label="s" highlight={hl} dim={running ? chars.map((_, k) => k).filter((k) => k < i) : []} />
      {(running || trap) && <Travel key={`t${s}`} path={[[cellX(X, i), Y], [SX, slotY(target)]]} label={opener ? CLOSER[ch] : ch} tone={trap ? 'danger' : opener ? 'info' : 'success'} delay={0.5} duration={1.1} absorb />}

      <Label key={`m${s}`} x={570} y={Y} anchor="start" size="sm" tone={opener ? 'info' : 'success'} wrap={390} show={running} delay={0.5}>
        {opener ? `opens: a "${CLOSER[ch]}" must come later, push it` : `closes: the top is "${ch}" too, so pop it`}
      </Label>
      <Label x={570} y={Y} anchor="start" size="sm" tone="danger" wrap={390} show={trap} delay={1.6}>{'the top is ")" but we got "]": return False'}</Label>
      <Label x={60} y={690} anchor="start" size="sm" tone="success" weight={650} show={s === 7} delay={0.4}>nothing left to expect: return True</Label>
      <Label x={60} y={690} anchor="start" size="sm" mono tone="success" show={s >= 9}>{'"[{}()]" → True'}</Label>
      <Label x={400} y={690} anchor="start" size="sm" mono tone="danger" show={s >= 9}>{'"[(])" → False'}</Label>
      <Label x={740} y={690} anchor="start" size="sm" mono tone="danger" show={s >= 9}>{'"((" → False'}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Check whether brackets are balanced',
  steps: [
    { caption: 'Brackets are **balanced** when each opening one is closed by its own kind, in the right order. Is `[{}()]` balanced?' },
    { caption: '`[` opens, so a `]` has to come later. Write that down in `expect`. It is a **stack**: a list where we add and remove only at the top.' },
    { caption: '`{` opens as well. Its closer `}` goes on top, because it has to come **first**.', duration: 6500 },
    { caption: '`}` closes. The top of the stack expected exactly that, so remove it. Taking the top item off is called **popping**.' },
    { caption: '`(` opens. Push the `)` we now expect.', duration: 5000 },
    { caption: '`)` arrives and matches the top. Pop it.', duration: 5000 },
    {
      caption: '`]` matches the last thing we were waiting for. Pop it.',
      checkpoint: {
        prompt: 'The last character is "]". What must be on top of the stack for the string to be balanced?',
        options: ['"]"', '"["', 'Nothing, it must be empty'],
        answer: 0,
        explanation: 'This stack stores the closers we still expect, so the top must equal the character itself. It is empty only after the pop.',
      },
      duration: 5000,
    },
    { caption: 'The stack is empty, so every opening bracket was closed. `not expect` is **True**.', duration: 6500 },
    { caption: 'The trap is counting only. `[(])` has two openers and two closers, but they **cross**: `]` arrives while `)` is expected. The stack catches the wrong order.', duration: 10000 },
    { caption: 'In the interview: each bracket is pushed or popped at most once, so **O(n)** time and up to O(n) space. Do not forget the final empty check: `((` never fails inside the loop.' },
  ],
  Scene,
});
