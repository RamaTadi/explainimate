'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Counter, Dim, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   perplexity info · BLEU/ROUGE success · public benchmark warning
 *   the score in each panel accent · blind spots danger · your app ink
 * All numbers are illustrative; perplexity and ROUGE-1 are computed from the words shown.
 */

const COL = [175, 500, 825];
const PANEL_W = 300;
const TOP = 160;
const PANEL_H = 420;
const PANELS: { title: string; tone: Tone; needs: string; blind: string; step: number }[] = [
  { title: 'Perplexity', tone: 'info', needs: 'needs: held-out text only', blind: 'fluent ≠ true', step: 1 },
  { title: 'BLEU / ROUGE', tone: 'success', needs: 'needs: a reference answer', blind: 'paraphrase scores low', step: 2 },
  { title: 'Benchmark', tone: 'warning', needs: 'needs: a public question set', blind: 'test may have leaked', step: 3 },
];
const REF = ['the', 'cat', 'sat', 'on', 'the', 'mat'];
const OUT = ['the', 'cat', 'sat', 'on', 'a', 'mat'];
const PROBS = [0.2, 0.05, 0.3, 0.4];
const PPL = Math.exp(PROBS.reduce((a, p) => a - Math.log(p), 0) / PROBS.length);
const shared = (() => {
  const used = new Set<number>();
  return OUT.filter((w) => {
    const j = REF.findIndex((r, k) => r === w && !used.has(k));
    if (j >= 0) used.add(j);
    return j >= 0;
  }).length;
})();

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const lit = (p: number) => s === PANELS[p]!.step;
  const blind = s >= 5 && s <= 6;
  const yourApp = s === 4 || s === 6;

  return (
    <>
      <SceneTitle sub="each one answers a single narrow question">Three classic LLM scores</SceneTitle>

      <Dim when={final} to={0.08}>
        {PANELS.map((p, i) => (
          <Fragment key={p.title}>
            <Swimlane x={COL[i]! - PANEL_W / 2} y={TOP} w={PANEL_W} h={PANEL_H} title={p.title} tone={p.tone} active={lit(i)} dim={s >= 1 && s <= 3 && !lit(i)} delay={i * 0.2} />
            <Label x={COL[i]!} y={TOP + PANEL_H - 40} size="xs" tone="muted" show={s >= p.step} delay={0.8}>
              {p.needs}
            </Label>
            <Box x={COL[i]!} y={630} w={PANEL_W} h={60} tone="danger" fill="soft" label={p.blind} labelSize="sm" show={blind} delay={0.3 + i * 0.3} />
          </Fragment>
        ))}

        {/* perplexity: probabilities of the real next words */}
        <Place show={s >= 1}>
          <BarChart x={55} y={250} w={240} h={120} max={1} format={(v) => v.toFixed(1)} bars={PROBS.map((v, i) => ({ label: `w${i + 1}`, value: v, tone: 'info' as Tone }))} />
          <Label x={COL[0]!} y={TOP + 70} size="xs" tone="muted">
            p of each real next word
          </Label>
          <Label x={COL[0]! - 30} y={470} size="sm" tone="muted">
            perplexity
          </Label>
          <Counter x={COL[0]! + 70} y={470} value={PPL} format={(v) => v.toFixed(1)} size="md" tone="accent" delay={0.6} />
        </Place>

        {/* ROUGE: shared words with a reference */}
        <Place show={s >= 2}>
          {REF.map((w, i) => (
            <Box key={`r${i}`} x={COL[1]! - 112 + (i % 3) * 112} y={260 + Math.floor(i / 3) * 44} w={100} h={36} label={w} labelSize="xs" mono tone="ink" />
          ))}
          {OUT.map((w, i) => (
            <Box key={`o${i}`} x={COL[1]! - 112 + (i % 3) * 112} y={370 + Math.floor(i / 3) * 44} w={100} h={36} label={w} labelSize="xs" mono tone={w === 'a' ? 'ink' : 'success'} fill={w === 'a' ? 'surface' : 'soft'} delay={0.3 + i * 0.08} />
          ))}
          <Label x={COL[1]! - 30} y={470} size="sm" tone="muted">
            {`ROUGE-1 ${shared}/6`}
          </Label>
          <Counter x={COL[1]! + 95} y={470} value={shared / REF.length} format={(v) => v.toFixed(2)} size="md" tone="accent" delay={0.8} />
        </Place>

        {/* benchmark: fixed questions with known answers */}
        <Place show={s >= 3}>
          {['Q1 (A)(B)(C)(D)', 'Q2 (A)(B)(C)(D)', 'Q3 (A)(B)(C)(D)', '… 1,000 questions'].map((q, i) => (
            <Label key={q} x={COL[2]!} y={245 + i * 46} size="xs" mono tone={i === 3 ? 'muted' : 'ink'} delay={0.2 + i * 0.15}>
              {q}
            </Label>
          ))}
          <Label x={COL[2]! - 40} y={470} size="sm" tone="muted">
            accuracy
          </Label>
          <Counter x={COL[2]! + 75} y={470} value={81} format={(v) => `${Math.round(v)}%`} size="md" tone="accent" delay={0.8} />
        </Place>

        {/* the question none of them asks */}
        <Place show={yourApp}>
          <Box x={500} y={700} w={760} h={56} tone="ink" fill="surface" label="Does it help MY users, from MY documents, safely?" labelSize="sm" glow={s === 4} glowTone="accent" />
          {COL.map((x, i) => (
            <Arrow key={x} from={[x, TOP + PANEL_H + 6]} to={[x < 500 ? 300 : x > 500 ? 700 : 500, 670]} tone="faint" dashed show={s === 4} delay={0.5 + i * 0.2} />
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Classic scores: quick signals, not the verdict
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="info">
          perplexity: predicts held-out text (fluent ≠ true)
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="success">
          BLEU/ROUGE: word overlap with a reference
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="warning">
          benchmarks: public accuracy, may be contaminated
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="accent">
          decide with your own task-specific test set
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three classic scores, three narrow questions',
  steps: [
    { caption: 'Language models have long been judged with three classic **automatic** scores: no people needed, cheap, and the same number every run. Each answers one narrow question.', duration: 9000 },
    { caption: '**Perplexity**: how well does the model predict real text it never saw? It reads the probability given to each actual next word and turns them into one number. Lower is better, and it needs no answers, only text (illustrative 5.4).', duration: 12000 },
    { caption: '**BLEU and ROUGE**: how many words does the output share with a **reference** answer a person wrote? Here 5 of the 6 reference words match, a ROUGE-1 of 0.83. It needs a reference for every input.', duration: 11500 },
    { caption: 'A public **benchmark**: a fixed set of questions with known answers, such as exam-style multiple choice, maths or code tasks. The score is the share answered correctly (illustrative 81%).', duration: 10500 },
    {
      caption: 'Now the question you actually care about: does this model help **your** users, from **your** documents, in your format, safely? None of the three measures that.',
      checkpoint: {
        prompt: 'Model X beats model Y on perplexity, ROUGE and a public benchmark. Is X certainly the better model for your support bot?',
        options: ['Yes, it wins all three', 'Not necessarily: none of them tests your task'],
        answer: 1,
        explanation: 'Each score measures something narrow and general. Only a test built from your own task shows which model serves your users better.',
      },
      duration: 10500,
    },
    { caption: 'Each also has a blind spot. Perplexity rewards fluent text, true or not. Overlap scores punish correct paraphrases. Benchmark questions may have leaked into training data, called **contamination**.', duration: 11500 },
    { caption: 'So use them as quick signals: track pretraining, compare base models, shortlist candidates. Make the final call with your own test set, graded by code checks, people or a validated LLM judge.', duration: 10500 },
    { caption: 'Interview answer: perplexity measures how well a model predicts held-out text, BLEU and ROUGE count word overlap with a reference, and benchmarks give accuracy on public questions. Each is narrow and can mislead, so I decide with my own task-specific test set.', duration: 12500 },
  ],
  Scene,
});
