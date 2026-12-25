'use client';
import { Box, Counter, Dim, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user's question warning · the plain answer muted · the role (system message) info
 *   the persona's answer info · what stays the same (knowledge) danger · the useful takeaway success
 * Answers are illustrative of typical model behaviour.
 */

const L = 255;
const R = 745;
const COL_W = 440;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const compare = s <= 2;

  return (
    <>
      <SceneTitle sub="a persona changes the voice, not the knowledge">Role prompting</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={180} w={900} h={56} tone="warning" fill="soft" show={s <= 5} />
        <Label x={500} y={180} size="sm" show={s <= 5}>
          “Can I claim my home office as a business expense?”
        </Label>

        {/* side-by-side answers */}
        <Place show={compare}>
          <Label x={L} y={260} size="sm" tone="muted" weight={650}>
            no role
          </Label>
          <Box x={R + 10} y={260} w={COL_W + 20} h={50} tone="info" fill="soft" label="system: “You are a strict tax auditor.”" labelSize="sm" show={s >= 0} glow={s === 0} glowTone="info" />

          <Place show={s >= 1}>
            <Travel path={[[L, 205], [L, 300]]} tone="muted" w={24} h={24} duration={0.5} absorb />
            <Box x={L} y={430} w={COL_W} h={210} tone="muted" fill="soft" tag="answer" delay={0.4} />
            <Label x={L - COL_W / 2 + 20} y={430} anchor="start" size="sm" wrap={COL_W - 40} delay={0.5}>
              Often yes! Many people who work from home can claim part of their bills. Check your local rules.
            </Label>
          </Place>
          <Place show={s >= 2}>
            <Travel path={[[R, 290], [R, 315]]} tone="info" w={24} h={24} duration={0.4} absorb />
            <Box x={R} y={430} w={COL_W} h={210} tone="info" fill="soft" tag="answer" delay={0.4} glow glowTone="info" />
            <Label x={R - COL_W / 2 + 20} y={430} anchor="start" size="sm" wrap={COL_W - 40} delay={0.5}>
              Only if the room is used regularly and only for work. Keep records: bills and proof of business use.
            </Label>
          </Place>
          <Label x={500} y={600} size="sm" tone="info" wrap={860} show={s === 2} delay={1.4}>
            stricter, more formal, focused on evidence
          </Label>
        </Place>

        {/* what changed and what did not */}
        <Place show={s >= 3 && s <= 4}>
          <Table
            x={95}
            y={260}
            colW={[200, 280, 330]}
            rowH={58}
            columns={['', 'no role', 'tax auditor role']}
            rows={[
              ['tone', 'friendly', 'strict, formal'],
              ['focus', 'general tips', 'evidence, records'],
              ['vocabulary', 'everyday', 'official terms'],
              ...(s >= 4 ? [['knowledge', 'the same', 'the same']] : []),
            ]}
            highlightCols={{ 2: 'info' }}
            highlightRows={s >= 4 ? { 3: 'danger' } : {}}
          />
          <Place show={s >= 4} delay={0.6}>
            <Label x={95} y={590} anchor="start" size="sm" tone="muted">
              weights changed:
            </Label>
            <Counter x={320} y={590} value={0} size="lg" tone="danger" anchor="start" />
            <Label x={420} y={590} anchor="start" size="sm" tone="danger" wrap={500}>
              this year’s rules are still unknown unless you put them in the prompt
            </Label>
          </Place>
        </Place>

        {/* vague role vs specific instruction */}
        <Place show={s === 5}>
          <Box x={L} y={400} w={COL_W} h={190} tone="muted" fill="soft" tag="vague" />
          <Label x={L} y={400} size="sm" wrap={COL_W - 40}>
            “You are a world-class tax expert.”
          </Label>
          <Box x={R} y={400} w={COL_W} h={190} tone="success" fill="soft" tag="specific" delay={0.5} glow glowTone="success" />
          <Label x={R} y={400} size="sm" wrap={COL_W - 40} delay={0.5}>
            “Check whether the room is used only for work, and list the records needed.”
          </Label>
          <Label x={500} y={570} size="sm" tone="success" wrap={860} delay={1.2}>
            specific instructions and facts in the prompt do more than a title
          </Label>
        </Place>

        {/* when a persona is useful */}
        <Place show={s === 6}>
          {[
            ['audience', '“explain it to a new customer”'],
            ['product voice', 'the same tone in every reply'],
            ['play a part', 'mock interviewer, tough customer'],
          ].map(([a, b], i) => (
            <Place key={a} delay={0.3 + i * 0.4}>
              <Box x={200 + i * 300} y={380} w={270} h={170} tone="success" fill="soft" />
              <Label x={200 + i * 300} y={330} size="sm" weight={650} tone="success">
                {a}
              </Label>
              <Label x={200 + i * 300} y={400} size="xs" wrap={230}>
                {b}
              </Label>
            </Place>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={280} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>
          Role prompt: “You are a …”
        </Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="info">
          shifts tone, focus and vocabulary
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="danger">
          adds no knowledge: the weights are unchanged
        </Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="success">
          use it for voice; put facts and instructions in the prompt
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Same question, new voice',
  steps: [
    { caption: 'A **role prompt** tells the model who to act as. It usually sits in the system message: “You are a strict tax auditor.” We will ask the same question with and without it.', duration: 9500 },
    { caption: 'Without a role, the large language model (LLM) answers like a helpful friend: “Often yes!”, general and upbeat (illustrative replies).', duration: 8500 },
    { caption: 'With the auditor role, the same question gets a different voice: conditions first, then the records you must keep. Stricter, more formal, focused on evidence.', duration: 10000 },
    { caption: 'Why: the model learned from text written by many kinds of people. A role steers it toward how that kind of person writes, so **tone**, **focus** and **vocabulary** shift.', duration: 10500 },
    {
      caption: 'But **knowledge** stays the same. The model’s weights, its learned numbers, did not change at all. If it never learned this year’s tax rules, the auditor persona does not know them either.',
      checkpoint: {
        prompt: 'The model never saw this year’s tax rules in training. Does “You are a strict tax auditor” let it answer with them?',
        options: ['Yes: the persona unlocks expert knowledge', 'No: a role changes style, not what the model knows'],
        answer: 1,
        explanation: 'A role is just more text in the prompt. The weights and training data are unchanged, so the model knows exactly what it knew before. New facts must be put in the prompt.',
      },
      duration: 12000,
    },
    { caption: 'So a vague “You are a world-class expert” usually changes accuracy little. A **specific instruction** and the facts in the prompt do far more than a title.', duration: 9500 },
    { caption: 'Where a persona does help: setting the **audience**, keeping a consistent **product voice**, and **playing a part** such as a mock interviewer. Test it like any prompt change.', duration: 10000 },
    { caption: 'Interview answer: a role prompt shifts tone, focus and vocabulary toward how that kind of person writes, but adds no knowledge, because the weights are unchanged. I use it for voice and put facts and specific instructions in the prompt.', duration: 12000 },
  ],
  Scene,
});
