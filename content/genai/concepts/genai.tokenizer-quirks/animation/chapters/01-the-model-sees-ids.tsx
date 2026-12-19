'use client';
import { Fragment } from 'react';
import { Arrow, Box, Callout, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   letters (what we see) ink, with the letter r in accent · tokens info · token ids warning
 *   wrong answer danger · fix success
 * Token splits and ids are illustrative: each tokenizer splits text its own way.
 */

const WORD = 'strawberry';
const R_COUNT = [...WORD].filter((ch) => ch === 'r').length; // 3
const TOKENS = [
  { t: 'str', id: 496 },
  { t: 'aw', id: 675 },
  { t: 'berry', id: 15717 },
];
const VARIANTS = [
  { text: '"hello"', ids: '[15339]' },
  { text: '" hello"', ids: '[24748]' },
  { text: '"Hello"', ids: '[9906]' },
  { text: '"HELLO"', ids: '[51812, 1623]' },
];

/** Token chips laid out left to right; returns centers for arrows. */
function chipLayout(toks: readonly string[], x: number, gap = 14) {
  let cx = x;
  return toks.map((t) => {
    const w = Math.max(70, t.length * 17 + 34);
    const mid = cx + w / 2;
    cx += w + gap;
    return { t, w, mid };
  });
}

const CHIPS = chipLayout(TOKENS.map((k) => k.t), 250, 40);
const NUM_TOKS = ['123', '4', ' +', '567', '8'];
const NUM_W = chipLayout(NUM_TOKS, 0, 12).reduce((a, ch) => a + ch.w + 12, -12);
const NUM = chipLayout(NUM_TOKS, 500 - NUM_W / 2, 12);
const SPELL = chipLayout([...WORD], 60, 6);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const letters = c.during(0, 2);
  const tokens = c.during(1, 2);
  const highlightR: Record<number, Tone> = Object.fromEntries([...WORD].map((ch, i) => [i, ch === 'r' ? 'accent' : undefined]).filter((e) => e[1]));

  return (
    <>
      <SceneTitle sub="the model reads token ids, never letters">Tokenizer quirks</SceneTitle>

      {/* the question */}
      <Label x={500} y={180} size="sm" tone="muted" show={letters}>How many r's are in "strawberry"?</Label>
      <Cells values={[...WORD]} x={175} y={250} cell={58} indices={false} highlight={s === 0 ? highlightR : {}} dim={s === 2 ? [...WORD].map((_, i) => i) : []} show={letters} />
      <Label x={500} y={318} size="sm" weight={650} tone="accent" show={s === 0} delay={0.6}>{`you can see ${R_COUNT} of them`}</Label>

      {/* tokens and ids */}
      {tokens &&
        CHIPS.map((ch, i) => (
          <Fragment key={ch.t}>
            <Box x={ch.mid} y={400} w={ch.w} h={58} label={ch.t} mono labelSize="sm" tone="info" fill="soft" delay={i * 0.25} />
            <Arrow from={[ch.mid, 432]} to={[ch.mid, 498]} tone="faint" delay={0.6 + i * 0.25} />
            <Box x={ch.mid} y={530} w={Math.max(ch.w, 104)} h={58} label={String(TOKENS[i]!.id)} mono labelSize="sm" tone="warning" fill="soft" glow={s === 2} glowTone="warning" delay={0.8 + i * 0.25} />
          </Fragment>
        ))}
      <Label x={130} y={400} anchor="end" size="sm" tone="info" show={tokens}>tokens</Label>
      <Label x={130} y={530} anchor="end" size="sm" tone="warning" show={tokens}>ids</Label>
      <Label x={900} y={530} anchor="end" size="xs" tone="faint" show={tokens}>split and ids illustrative</Label>
      <Callout at={[760, 640]} target={[620, 560]} text={'model\'s answer: "2"'} tone="danger" width={260} show={s === 2} delay={0.8} />
      <Label x={60} y={650} anchor="start" size="sm" tone="muted" wrap={520} show={s === 2} delay={0.4}>
        all the model gets: three numbers, letters hidden inside
      </Label>

      {/* spaces and capitals */}
      <Table
        columns={['text', 'token ids']}
        rows={VARIANTS.map((v) => [v.text, s >= 4 ? v.ids : '?'])}
        rowKeys={VARIANTS.map((v) => v.text)}
        x={180}
        y={210}
        colW={[260, 380]}
        rowH={64}
        highlightCols={s >= 4 ? { 1: 'warning' } : {}}
        show={c.during(3, 4)}
      />
      <Label x={820} y={556} anchor="end" size="xs" tone="faint" show={s === 4}>ids are illustrative</Label>
      <Label x={500} y={620} size="sm" tone="warning" wrap={760} show={s === 4} delay={0.4}>
        A leading space or a capital letter gives a completely different token, and the model has to learn they mean the same word.
      </Label>

      {/* numbers */}
      <Label x={500} y={230} size="md" mono weight={650} show={s === 5}>1234 + 5678</Label>
      {s === 5 &&
        NUM.map((ch, i) => <Box key={i} x={ch.mid} y={340} w={ch.w} h={58} label={ch.t} mono labelSize="sm" tone="info" fill="soft" delay={0.4 + i * 0.15} />)}
      <Label x={500} y={450} size="sm" tone="muted" wrap={760} show={s === 5} delay={1.2}>
        Digits are grouped into uneven chunks, so the ones, tens and hundreds columns never line up the way they do on paper.
      </Label>

      {/* fixes */}
      <Label x={60} y={200} anchor="start" size="sm" weight={650} tone="success" show={s === 6}>fix 1: spell it out first, one letter per token</Label>
      {s === 6 &&
        SPELL.map((ch, i) => (
          <Box key={i} x={ch.mid} y={262} w={ch.w} h={52} label={ch.t} mono labelSize="sm" tone={ch.t === 'r' ? 'accent' : 'success'} fill="soft" delay={0.3 + i * 0.08} />
        ))}
      <Label x={60} y={380} anchor="start" size="sm" weight={650} tone="success" show={s === 6} delay={1}>fix 2: let the model call code</Label>
      <CodeBlock x={60} y={420} w={600} code={'word = "strawberry"\nprint(word.count("r"))  # 3'} highlight={[2]} highlightTone="success" show={s === 6} delay={1.2} />

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        The model sees token ids, not letters
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Letter counting, spelling, spacing and digit arithmetic all suffer. Spell it out or hand it to code.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The model sees ids, not letters',
  steps: [
    { caption: 'A classic test: "How many r\'s are in strawberry?" You see ten letters and count three r\'s. Language models have often answered "2".', duration: 10500 },
    { caption: 'The model never receives letters. The tokenizer first cuts the word into tokens, for example `str`, `aw`, `berry`, and turns each into its id number.', duration: 10500 },
    {
      caption: 'So the model gets three numbers. The letters inside each token are hidden. To count r\'s it must have memorised how each token is spelled and add up across them, a task it was never directly trained on. It often slips.',
      checkpoint: {
        prompt: 'Why can an LLM miscount the r\'s in "strawberry"?',
        options: ['It cannot read English', 'It receives multi-letter tokens as id numbers, not individual letters', 'The word is too long for its memory'],
        answer: 1,
        explanation: 'Letters are hidden inside tokens. The model only sees ids like 496, 675, 15717 (illustrative).',
      },
      duration: 14000,
    },
    { caption: 'The same effect hides in everyday text. Here is "hello" four ways: plain, with a space in front, capitalised, and in capitals. Are these the same token?', duration: 9500 },
    { caption: 'No. Each one is a **different token id**, and the all-caps version even splits in two. The model has to learn from data that they mean the same word, which is why odd spacing or casing can change answers.', duration: 13000 },
    { caption: 'Numbers too. A tokenizer may group digits as `123` + `4` and `567` + `8`. The columns of a sum no longer line up, which is one reason long arithmetic goes wrong.', duration: 11500 },
    { caption: 'Fixes follow from the cause. Ask the model to spell the word out first, so each letter becomes its own token, then count. Or let it run code, which counts characters exactly: `word.count("r")` gives 3.', duration: 13000 },
    { caption: 'Interview answer: the model reads token ids, not characters. "strawberry" arrives as a few multi-letter tokens, so letter counting, spelling and digit arithmetic are hard. Spelling it out or using a code tool fixes it.', duration: 12000 },
  ],
  Scene,
});
