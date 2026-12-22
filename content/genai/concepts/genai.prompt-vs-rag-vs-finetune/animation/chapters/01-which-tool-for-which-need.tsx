'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   prompting warning · RAG info · fine-tuning success
 *   the need being placed accent · a wrong choice danger
 * Effort bars are qualitative, not measurements.
 */

const LANES: readonly { id: string; title: string; sub: string; tone: Tone; x: number }[] = [
  { id: 'prompt', title: 'Prompting', sub: 'changes the instructions', tone: 'warning', x: 30 },
  { id: 'rag', title: 'RAG', sub: 'changes what it can see', tone: 'info', x: 350 },
  { id: 'ft', title: 'Fine-tuning', sub: 'changes the weights', tone: 'success', x: 670 },
];
const LW = 300;
const mid = (id: string) => LANES.find((l) => l.id === id)!.x + LW / 2;

const FACTS: Record<string, { effort: number; effortLabel: string; lines: readonly string[] }> = {
  prompt: { effort: 0.1, effortLabel: 'minutes', lines: ['fresh facts: no', 'cites sources: no', 'fixed style: partly'] },
  rag: { effort: 0.5, effortLabel: 'build an index', lines: ['fresh facts: yes', 'cites sources: yes', 'fixed style: no'] },
  ft: { effort: 0.9, effortLabel: 'data + training', lines: ['fresh facts: poorly', 'cites sources: no', 'fixed style: yes'] },
};

const NEEDS: readonly { text: string; long: string; to: string; step: number }[] = [
  { text: 'Cite HR policies that change monthly', long: 'Answer from HR policies that change monthly, with sources', to: 'rag', step: 4 },
  { text: 'Summarise an email in 3 bullets', long: '', to: 'prompt', step: 5 },
  { text: 'Always our exact ticket format and tone', long: '', to: 'ft', step: 5 },
  { text: 'Tag tickets: 40 categories, high volume', long: '', to: 'ft', step: 5 },
];

const TREE = [
  { q: 'Can a better prompt do it?', a: 'prompting', tone: 'warning' as Tone },
  { q: 'Needs private or changing knowledge?', a: 'add RAG', tone: 'info' as Tone },
  { q: 'Behaviour still wrong, many good examples?', a: 'fine-tune', tone: 'success' as Tone },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 2 || c.during(4, 5);
  const placing = c.during(4, 5);

  return (
    <>
      <SceneTitle sub="three ways to adapt a model, and which need each one fits">Prompting vs RAG vs fine-tuning</SceneTitle>

      {LANES.map((l) => (
        <Swimlane key={l.id} x={l.x} y={placing ? 250 : 150} w={LW} h={placing ? 470 : 560} title={l.title} sub={l.sub} tone={l.tone} active={s === 0 || (s === 2 && l.id !== 'prompt')} dim={s === 2 && l.id === 'prompt'} show={lanes} />
      ))}

      {/* comparison */}
      {LANES.map((l) => {
        const f = FACTS[l.id]!;
        return (
          <Fragment key={`f-${l.id}`}>
            <Meter x={l.x + 20} y={290} w={LW - 40} value={s === 1 ? f.effort : 0} tone={l.tone} label={`effort: ${f.effortLabel}`} duration={0.9} show={s === 1} />
            {f.lines.map((t, i) => (
              <Label key={t} x={l.x + 20} y={370 + i * 60} anchor="start" size="sm" tone={t.endsWith('yes') ? 'success' : t.endsWith('no') ? 'muted' : 'ink'} show={s === 1} delay={0.6 + i * 0.3}>
                {t}
              </Label>
            ))}
          </Fragment>
        );
      })}

      {/* the myth */}
      <Box x={mid('ft')} y={290} w={260} h={60} label="train on the handbook" labelSize="sm" tone="danger" fill="soft" show={s === 2} delay={0.2} />
      {['facts absorbed unreliably', 'stale until retrained', 'cannot cite', 'can still invent'].map((t, i) => (
        <Label key={t} x={mid('ft')} y={380 + i * 55} size="sm" tone="danger" show={s === 2} delay={0.8 + i * 0.3}>{t}</Label>
      ))}
      <Box x={mid('rag')} y={290} w={260} h={60} label="index the handbook" labelSize="sm" tone="info" fill="soft" show={s === 2} delay={0.4} />
      {['update a doc, re-index', 'answers cite passages', 'can say "I don\'t know"', 'per-user permissions'].map((t, i) => (
        <Label key={t} x={mid('rag')} y={380 + i * 55} size="sm" tone="success" show={s === 2} delay={1.6 + i * 0.3}>{t}</Label>
      ))}

      {/* decision tree */}
      {TREE.map((t, i) => {
        const y = 210 + i * 150;
        return (
          <Fragment key={t.q}>
            <Box x={330} y={y} w={560} h={76} label={t.q} labelSize="sm" tone="ink" fill="surface" show={s === 3} delay={i * 0.5} />
            <Arrow from={[612, y]} to={[728, y]} tone={t.tone} label="yes" labelSize="xs" show={s === 3} delay={i * 0.5 + 0.3} />
            <Box x={840} y={y} w={210} h={64} label={t.a} labelSize="sm" tone={t.tone} fill="soft" show={s === 3} delay={i * 0.5 + 0.5} />
            {i < TREE.length - 1 && <Arrow from={[330, y + 40]} to={[330, y + 110]} tone="faint" label="no / not enough" labelSize="xs" show={s === 3} delay={i * 0.5 + 0.3} />}
          </Fragment>
        );
      })}
      <Label x={500} y={680} size="sm" tone="muted" wrap={880} show={s === 3} delay={1.8}>cheapest first; each step adds cost only when the previous one is not enough</Label>

      {/* needs dropping into lanes */}
      <Box x={500} y={190} w={800} h={60} label={NEEDS[0]!.long} labelSize="sm" tone="accent" fill="soft" show={s === 4} />
      {s === 4 && <Travel key="n0" path={[[500, 222], [mid('rag'), 340], [mid('rag'), 410]]} tone="info" w={24} h={24} duration={1.1} delay={0.6} absorb />}
      {NEEDS.map((n, i) => {
        const placed = s > n.step || (s === n.step && placing);
        const sameLaneBefore = NEEDS.slice(0, i).filter((m) => m.to === n.to).length;
        const lane = LANES.find((l) => l.id === n.to)!;
        return (
          <Fragment key={n.text}>
            {s === 5 && n.step === 5 && <Travel key={`n${i}`} path={[[500, 190], [mid(n.to), 340], [mid(n.to), 410 + sameLaneBefore * 140]]} tone={lane.tone} w={24} h={24} duration={1.1} delay={0.2 + i * 0.6} absorb />}
            <Box x={mid(n.to)} y={425 + sameLaneBefore * 140} w={280} h={118} tone={lane.tone} fill="soft" show={placing && placed} delay={s === n.step ? (n.step === 4 ? 1.6 : 1.2 + i * 0.6) : 0} />
            <Label x={mid(n.to)} y={425 + sameLaneBefore * 140} size="sm" wrap={250} show={placing && placed} delay={s === n.step ? (n.step === 4 ? 1.6 : 1.2 + i * 0.6) : 0}>{n.text}</Label>
          </Fragment>
        );
      })}

      {/* they stack */}
      <Box x={500} y={230} w={600} h={70} label="1. prompt: clear instructions, examples" labelSize="sm" tone="warning" fill="soft" show={s === 6} />
      <Box x={500} y={360} w={600} h={70} label="2. + RAG: your documents in the context" labelSize="sm" tone="info" fill="soft" show={s === 6} delay={0.6} />
      <Box x={500} y={490} w={600} h={70} label="3. + fine-tuned model: your format and tone" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={1.2} />
      <Arrow from={[500, 268]} to={[500, 322]} tone="faint" show={s === 6} delay={0.6} />
      <Arrow from={[500, 398]} to={[500, 452]} tone="faint" show={s === 6} delay={1.2} />
      <Label x={500} y={630} size="sm" weight={650} wrap={880} show={s === 6} delay={1.8}>They combine: a fine-tuned model can still answer from RAG context</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(7)}>Knowledge → RAG, behaviour → fine-tune</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Prompting changes instructions, RAG adds knowledge at question time, fine-tuning changes behaviour. Company knowledge: RAG. Format, tone or a narrow task: fine-tune. Try prompting first.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Which tool for which need?',
  steps: [
    { caption: 'Three ways to adapt an LLM. **Prompting** changes the instructions. **RAG** changes what the model can see at question time. **Fine-tuning** changes the model\'s weights by training on examples.', duration: 12000 },
    { caption: 'Compared: prompting takes minutes; RAG needs an index; fine-tuning needs labelled data and training runs. Only RAG handles fresh facts and cites sources. Only fine-tuning reliably fixes a style or format.', duration: 14000 },
    { caption: 'The classic mistake: "fine-tune it on our handbook". Facts are absorbed unreliably, go stale until the next training run, cannot be cited, and the model can still invent. Indexing the handbook for RAG avoids all four.', duration: 14500 },
    { caption: 'A simple decision order, cheapest first. Can a better prompt do it? Then prompt. Does it need private or changing knowledge? Add RAG. Is the behaviour still wrong and do you have many good examples? Fine-tune.', duration: 14000 },
    {
      caption: 'Need: "answer from HR policies that change monthly, with sources". That is knowledge, it changes, and it must be cited: **RAG**.',
      checkpoint: {
        prompt: 'The bot must answer from HR policies that change every month and show where each answer came from. Which approach fits?',
        options: ['Prompting alone', 'RAG', 'Fine-tuning on the policies'],
        answer: 1,
        explanation: 'Private, changing facts with citations: RAG picks up edits after a re-index and cites the passages. Fine-tuning would go stale and cannot cite.',
      },
      duration: 12000,
    },
    { caption: 'More needs. Summarising an email is a prompt. Always replying in an exact format and tone that prompting cannot hold, or sorting tickets into 40 categories at high volume, suits fine-tuning, often of a smaller, cheaper model.', duration: 15000 },
    { caption: 'They are not rivals. A real system often stacks all three: a good prompt, RAG for your documents, and sometimes a fine-tuned model for your format and tone.', duration: 10500 },
    { caption: 'Interview answer: prompting changes instructions, RAG adds knowledge at question time, fine-tuning changes behaviour in the weights. For company knowledge I use RAG: fresh, citable, no retraining. I fine-tune for format, tone or a narrow task, and always try prompting first.', duration: 14500 },
  ],
  Scene,
});
