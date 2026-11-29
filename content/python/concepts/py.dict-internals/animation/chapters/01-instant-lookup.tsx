'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const CODE = `ages = {'ann': 31, 'bob': 25, 'cy': 40}
ages['bob']        # 25
ages['dee'] = 19   # add a new key`;

function Scene() {
  const c = useLessonClock();
  const rows = [['ann', '31'], ['bob', '25'], ['cy', '40'], ...(c.at(3) ? [['dee', '19']] : [])];
  return (
    <>
      <SceneTitle sub="find a value by its key, without searching">A dict: keys to values</SceneTitle>
      <CodeBlock x={60} y={140} w={720} code={CODE} highlight={c.pick({ 0: [1], 2: [2], 3: [3], 4: [] })} focus={c.during(0, 3)} />
      <Table x={250} y={340} colW={[250, 250]} rowH={54} columns={['key', 'value']} rows={rows} rowKeys={rows.map((r) => r[0] ?? '')} highlightRows={c.during(2, 2) ? { 1: 'accent' } : c.during(3, 3) ? { 3: 'success' } : {}} />
      <Label x={500} y={660} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        A list would have to check items one by one. A dict jumps almost straight to the key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A dict: keys to values',
  steps: [
    { caption: 'A **dict** (dictionary) stores pairs: a **key** and its **value**. Here each person’s name is a key, and their age is the value.' },
    {
      caption: 'Before we look inside, a question.',
      checkpoint: {
        prompt: 'A dict holds a million names. Roughly how long does `ages[\'bob\']` take compared with a dict of three names?',
        options: ['About a million times longer', 'About the same', 'Twice as long'],
        answer: 1,
        explanation: 'Looking up a key in a dict takes about the same time no matter how many keys it holds. This lesson shows why.',
      },
    },
    { caption: '`ages[\'bob\']` gives `25`, and it takes about the same time whether the dict holds three keys or a million. It does **not** check the keys one by one.' },
    { caption: 'Adding a key is just as fast: `ages[\'dee\'] = 19` puts a new pair in.' },
    { caption: 'How can it find a key without searching? The trick is to turn each key into a **number** that says where to store it. That is called **hashing**, and it is the next chapter.' },
  ],
  Scene,
});
