'use client';
import { Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ungrounded side muted · grounded side info · source passages warning
 *   invented answers danger · grounded / honest answers success · the temperature dial accent
 * The policy text and answers are illustrative.
 */

const LX = 264; // left panel centre
const RX = 736; // right panel centre
const PW = 448;
const TOOLKIT = ['ground it in sources', 'allow “I don’t know”', 'ask for citations, check them', 'tools for facts and maths', 'review costly outputs'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const q2 = s === 4;
  const temp = s === 5;
  const toolkit = s === 6;

  return (
    <>
      <SceneTitle sub="give it the facts and a way out">Reducing hallucination</SceneTitle>

      <Dim when={final || toolkit} to={final ? 0.08 : 0}>
        <Box x={500} y={185} w={920} h={64} tone="ink" fill="surface" />
        <Label x={500} y={185} size="sm" wrap={880}>
          {q2 ? '“Does the Pro plan include phone support?”' : '“How many days do Pro customers have to request a refund?”'}
        </Label>

        {/* panels */}
        <Box x={LX} y={475} w={PW} h={440} tone="muted" fill="surface" />
        <Box x={RX} y={475} w={PW} h={440} tone="info" fill="surface" />
        <Label x={LX} y={285} size="sm" weight={650} tone="muted">
          no sources
        </Label>
        <Label x={RX} y={285} size="sm" weight={650} tone="info">
          sources + a way out
        </Label>

        {/* left: answers from memory */}
        <Dim when={s >= 2 && s <= 3} to={0.5}>
          <Box x={LX} y={355} w={400} h={60} tone="muted" fill="soft" label="the question only" labelSize="sm" />
          <Place show={s >= 1 && !temp}>
            <Box x={LX} y={560} w={400} h={130} tone="danger" fill="soft" glow={s === 1 || q2} glowTone="danger" />
            <Label x={LX} y={545} size="sm" wrap={360}>
              {q2 ? 'Yes, 24/7 phone support is included.' : 'Pro customers can request a refund within 30 days.'}
            </Label>
            <Label x={LX} y={605} size="sm" tone="danger" weight={650} delay={0.6}>
              {q2 ? '✗ invented feature' : '✗ real policy: 14 days'}
            </Label>
          </Place>
        </Dim>
        {temp &&
          [0, 1, 2].map((i) => (
            <Place key={i} delay={i * 0.4}>
              <Box x={LX} y={480 + i * 62} w={400} h={50} tone="danger" fill="soft" />
              <Label x={LX} y={480 + i * 62} size="sm">
                {`run ${i + 1} at T = 0: 30 days`}
              </Label>
            </Place>
          ))}
        <Label x={LX} y={415} size="sm" tone="accent" weight={650} show={temp}>
          temperature 0
        </Label>
        <Label x={LX} y={650} size="sm" tone="danger" wrap={400} show={temp} delay={1.4}>
          same wrong guess, every time
        </Label>

        {/* right: grounded prompt */}
        <Dim when={temp} to={0.3}>
          <Place show={s >= 2}>
            <Box x={RX} y={355} w={400} h={60} tone="warning" fill="soft" />
            <Label x={RX} y={355} size="sm" wrap={370}>
              [1] Pro plan: refunds within 14 days of purchase.
            </Label>
            <Box x={RX} y={445} w={400} h={90} tone="info" fill="soft" delay={0.8} />
            <Label x={RX} y={445} size="sm" wrap={370} delay={0.8}>
              Answer only from the sources. If they don’t say, answer “I don’t know”.
            </Label>
          </Place>
          {s === 2 && <Travel key="src" path={[[RX + 260, 250], [RX + 260, 355], [RX + 205, 355]]} tone="warning" label="policy doc" duration={1} absorb />}
          <Place show={s >= 3}>
            <Box x={RX} y={600} w={400} h={90} tone="success" fill="soft" glow={s === 3 || q2} glowTone="success" />
            <Label x={RX} y={600} size="sm" wrap={360}>
              {q2 ? 'I don’t know: the sources don’t mention phone support.' : 'Pro customers have 14 days [1].'}
            </Label>
          </Place>
        </Dim>
      </Dim>

      {/* the toolkit */}
      <Place show={toolkit}>
        {TOOLKIT.map((t, i) => (
          <Box key={t} x={500} y={300 + i * 82} w={560} h={64} label={`${i + 1}. ${t}`} labelSize="sm" tone={i < 2 ? 'success' : 'info'} fill="surface" delay={i * 0.3} />
        ))}
        <Label x={500} y={700} size="sm" tone="muted" delay={1.8}>
          each layer cuts hallucination; none removes it
        </Label>
      </Place>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Reducing hallucination
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="success">
          ground it: sources in the prompt, answer only from them
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="info">
          allow “I don’t know”; cite, verify, use tools
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="accent">
          temperature 0: consistent, not correct
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Give it sources and a way out',
  steps: [
    { caption: 'A support bot gets a policy question. On the left, the large language model (LLM) answers from memory alone. On the right, we will give it sources and a way out (illustrative example).', duration: 9500 },
    { caption: 'From memory, it answers fluently: **30 days**. The real policy says 14. It filled the gap with a plausible number, a hallucination.', duration: 9000 },
    { caption: 'On the right, the app puts the real policy passage into the prompt, labelled [1], and adds an instruction: answer only from the sources, and say **“I don’t know”** if they don’t cover it. This is **grounding**.', duration: 12000 },
    { caption: 'Now the answer comes from the passage: **14 days**, with the citation [1] showing where it came from. Anyone can check it.', duration: 8500 },
    { caption: 'A question the sources never mention: phone support. From memory, the model invents a feature. Grounded and allowed to say so, it answers **“I don’t know”**. Without that permission, models tend to guess.', duration: 11500 },
    {
      caption: 'Does **temperature 0** fix the left side? No. Temperature only controls how random the token choice is. With no knowledge of the policy, it now gives the **same wrong guess** every time.',
      checkpoint: {
        prompt: 'Set the ungrounded bot’s temperature to 0 and ask again. What happens to the “30 days” answer?',
        options: ['It becomes “14 days”', 'It says “I don’t know”', 'It stays “30 days”, now every time'],
        answer: 2,
        explanation: 'Temperature changes randomness, not knowledge. At 0 the model always picks its top token, so its top guess, 30 days, comes back every run.',
      },
      duration: 11500,
    },
    { caption: 'The toolkit, in layers: ground it in sources, allow “I don’t know”, ask for citations and check them, use tools for exact facts and maths, and review outputs where mistakes are costly. Each cuts hallucination; none removes it.', duration: 13000 },
    { caption: 'Interview answer: ground the model with trusted sources, tell it to answer only from them and say “I don’t know” otherwise, ask for citations, use tools and verify outputs. Lower temperature makes guesses consistent, not correct.', duration: 11500 },
  ],
  Scene,
});
