'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const STAMP = `from datetime import datetime

def log(msg, when=datetime.now()):
    print(when, msg)`;
const DC = `from dataclasses import dataclass, field

@dataclass
class Cart:
    items: list = []          # ValueError
    items: list = field(default_factory=list)`;
const MEMO = `def fib(n, _memo={0: 0, 1: 1}):
    if n not in _memo:
        _memo[n] = fib(n - 1) + fib(n - 2)
    return _memo[n]`;

function Scene() {
  const c = useLessonClock();
  const scene = c.pick({ 0: 'stamp', 2: 'dc', 4: 'memo', 6: 'lint' });
  return (
    <>
      <SceneTitle sub="the same rule, in other clothes">In the wild</SceneTitle>
      {scene === 'stamp' && (
        <>
          <CodeBlock x={60} y={150} w={700} code={STAMP} highlight={[3]} focus />
          <Label x={500} y={470} size="md" mono tone={c.at(1) ? 'danger' : 'muted'} show={c.at(1)}>
            2026-11-28 09:00:00.000  started
          </Label>
          <Label x={500} y={520} size="md" mono tone="danger" show={c.at(1)} delay={0.2}>
            2026-11-28 09:00:00.000  finished   ← same time
          </Label>
          <Label x={500} y={610} size="sm" tone="muted" show={c.at(1)}>
            Evaluated once, at import. Use when=None and call datetime.now() inside.
          </Label>
        </>
      )}
      {scene === 'dc' && (
        <>
          <CodeBlock x={60} y={150} w={820} code={DC} highlight={c.pick({ 2: [5], 3: [6] })} highlightTone={c.at(3) ? 'success' : 'danger'} focus />
          <Label x={500} y={520} size="sm" tone="danger" show={c.during(2, 2)} mono wrap={820}>
            ValueError: mutable default &lt;class &apos;list&apos;&gt; for field items is not allowed: use default_factory
          </Label>
          <Label x={500} y={520} size="sm" tone="success" show={c.at(3)}>
            default_factory is called once per instance — a fresh list each time
          </Label>
        </>
      )}
      {scene === 'memo' && (
        <>
          <CodeBlock x={60} y={150} w={760} code={MEMO} highlight={[1]} focus={c.at(5)} />
          <Box x={500} y={500} w={420} h={90} label="{0: 0, 1: 1, 2: 1, 3: 2, …}" sub="persists across calls — on purpose" mono tone="info" fill="soft" show={c.at(5)} labelSize="sm" />
          <Label x={500} y={610} size="sm" tone="muted" show={c.at(5)}>
            Works, but functools.cache says it more clearly.
          </Label>
        </>
      )}
      {scene === 'lint' && (
        <>
          <Box x={300} y={260} w={420} h={90} label="flake8-bugbear  B006" sub="mutable data structures for argument defaults" tone="warning" fill="soft" labelSize="sm" />
          <Box x={700} y={400} w={420} h={90} label="pylint  W0102" sub="dangerous-default-value" tone="warning" fill="soft" labelSize="sm" delay={0.15} />
          <Box x={500} y={590} w={820} h={110} label="“Defaults are evaluated once, when def runs, and stored on the function.”" sub="the one sentence to say in an interview" tone="accent" fill="soft" glow show={c.at(7)} labelSize="sm" />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'In the wild',
  steps: [
    { caption: 'The rule is not about lists — it is about **when defaults are evaluated**. A timestamp default is the second most common victim.' },
    { caption: '`datetime.now()` ran once, when the module was imported. Every log line without an explicit `when` carries the same frozen time. Same fix: `when=None`, compute inside.' },
    { caption: '`dataclasses` protect you: a field defaulting to a list, dict or set raises `ValueError` when the class is created, because the default would be shared by every instance.' },
    { caption: 'The fix there is `field(default_factory=list)` — a callable the dataclass invokes **once per instance**, giving each object its own list.', notes: 'dataclasses check for list, dict and set (and, since 3.11, any unhashable default). Pydantic models copy mutable defaults per instance, so `items: list = []` is safe there.' },
    { caption: 'Sometimes the shared default is used deliberately — as a cache that survives between calls.' },
    { caption: 'This `fib` memoizes into its default dict. It works precisely because the dict is created once. Today, `@functools.cache` expresses the intent far more clearly.' },
    { caption: 'Linters catch the accident: flake8-bugbear reports **B006**, pylint reports **W0102 dangerous-default-value**. Enable one in CI and this bug never ships.' },
    { caption: 'The one-sentence answer: **default values are evaluated once, when `def` executes, and stored on the function object** — so a mutable default is shared by every call that uses it. Use `None` and build inside.' },
  ],
  Scene,
});
