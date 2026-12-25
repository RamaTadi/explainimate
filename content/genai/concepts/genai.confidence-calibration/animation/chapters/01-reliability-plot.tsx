'use client';
import { BarChart, Box, Dim, Label, LineChart, Meter, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   perfect calibration muted · the model's measured curve accent · correct success
 *   wrong / overconfidence gap danger · detection signals info · sample answers warning
 * All numbers are illustrative.
 */

const PX = 110;
const PY = 215;
const PW = 400;
const PH = 400;
const D0 = 0.4;
const sx = (v: number) => PX + ((v - D0) / (1 - D0)) * PW;
const sy = (v: number) => PY + PH - ((v - D0) / (1 - D0)) * PH;
const CONF = [0.55, 0.65, 0.75, 0.85, 0.95];
const ACC = [0.5, 0.55, 0.6, 0.66, 0.72];
const SAMPLES = ['1932', '1928', '1932', '1936', '1930'];
const RX = 780;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const intro = s <= 1;
  const chart = s >= 2 && s <= 6;
  const measured = s >= 4;

  return (
    <>
      <SceneTitle sub="does a 0.9 answer turn out right 90% of the time?">Confidence and calibration</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* two answers, both sounding sure */}
        <Place show={intro}>
          {[
            { q: 'Capital of Australia?', a: 'Canberra', p: 0.97, ok: true, y: 250 },
            { q: 'Year the old mill bridge opened?', a: '1932', p: 0.95, ok: false, y: 380 },
          ].map((r, i) => (
            <Place key={r.q} delay={i * 0.5}>
              <Label x={60} y={r.y} anchor="start" size="sm">
                {r.q}
              </Label>
              <Label x={500} y={r.y} anchor="start" size="sm" mono weight={650} tone={r.ok ? 'success' : 'danger'}>
                {`${r.a} ${r.ok ? '✓' : '✗'}`}
              </Label>
              <Meter x={680} y={r.y - 8} w={260} h={16} value={r.p} tone="accent" valueLabel={`p = ${r.p}`} />
            </Place>
          ))}
          <Label x={500} y={470} size="sm" tone="muted" delay={1}>
            both look equally sure; one is wrong
          </Label>
        </Place>
        <Place show={s === 1}>
          <BarChart x={300} y={540} w={400} h={110} max={1} format={(v) => v.toFixed(2)} bars={[{ label: '1932', value: 0.95, tone: 'accent' }, { label: '1928', value: 0.03 }, { label: '1936', value: 0.02 }]} />
          <Label x={810} y={600} size="sm" tone="accent" wrap={260}>
            confidence = probability of the answer token
          </Label>
        </Place>

        {/* reliability plot */}
        <Place show={chart}>
          <LineChart x={PX} y={PY} w={PW} h={PH} xDomain={[D0, 1]} yDomain={[D0, 1]} xLabel="confidence (token probability)" yLabel="actual accuracy" series={[{ id: 'diag', points: [[D0, D0], [1, 1]], tone: 'muted', dashed: true }]} />
          {[0.4, 0.7, 1].map((v) => (
            <Place key={v}>
              <Label x={sx(v)} y={PY + PH + 58} size="xs" mono tone="muted">
                {String(v)}
              </Label>
              <Label x={PX - 30} y={sy(v)} size="xs" mono tone="muted">
                {String(v)}
              </Label>
            </Place>
          ))}
          <Label x={sx(0.56)} y={sy(0.82)} size="xs" tone="muted">
            perfectly calibrated
          </Label>
        </Place>
        <Place show={s === 3}>
          <Box x={sx(0.95)} y={PY + PH / 2} w={PW / 6} h={PH} tone="info" fill="soft" />
          <Label x={RX} y={330} size="sm" tone="info" wrap={330}>
            1. ask many questions with known answers
          </Label>
          <Label x={RX} y={420} size="sm" tone="info" wrap={330} delay={0.5}>
            2. bin answers by confidence, e.g. all scored 0.9 to 1.0
          </Label>
          <Label x={RX} y={510} size="sm" tone="info" wrap={330} delay={1}>
            3. measure each bin’s accuracy and plot it
          </Label>
        </Place>
        <Place show={chart && measured}>
          <LineChart x={PX} y={PY} w={PW} h={PH} xDomain={[D0, 1]} yDomain={[D0, 1]} series={[{ id: 'model', points: CONF.map((v, i) => [v, ACC[i]!] as const), tone: 'accent' }]} />
          {CONF.map((v, i) => (
            <Box key={v} x={sx(v)} y={sy(ACC[i]!)} w={14} h={14} radius={7} tone="accent" fill="solid" delay={i * 0.15} />
          ))}
          <Box x={sx(0.95) + 16} y={(sy(0.95) + sy(0.72)) / 2} w={6} h={sy(0.72) - sy(0.95)} radius={3} tone="danger" fill="solid" delay={1} />
        </Place>
        <Place show={s === 4}>
          <Label x={RX} y={340} size="md" tone="danger" weight={650} delay={1}>
            overconfident
          </Label>
          <Label x={RX} y={420} size="sm" wrap={330} delay={1.3}>
            scored 0.95, right only 72% of the time
          </Label>
          <Label x={RX} y={510} size="sm" tone="muted" wrap={330} delay={1.6}>
            points below the diagonal: it sounds surer than it is
          </Label>
        </Place>

        {/* why the signal is shaky */}
        <Place show={s === 5}>
          {['tuning rewards sounding sure', 'rates wording, not facts', '“90% sure” in words: just text'].map((t, i) => (
            <Box key={t} x={RX} y={320 + i * 120} w={360} h={96} label={t} labelSize="sm" tone="danger" fill="soft" delay={i * 0.4} />
          ))}
        </Place>

        {/* detecting likely hallucinations */}
        <Place show={s === 6}>
          <Label x={RX} y={270} size="sm" tone="info" weight={650}>
            signals of a likely hallucination
          </Label>
          <Box x={RX} y={335} w={360} h={60} label="low probability on key tokens" labelSize="sm" tone="info" fill="soft" />
          <Box x={RX} y={415} w={360} h={60} label="samples disagree" labelSize="sm" tone="info" fill="soft" delay={0.4} />
          {SAMPLES.map((y, i) => (
            <Box key={i} x={RX - 144 + i * 72} y={485} w={64} h={40} label={y} labelSize="xs" mono tone="warning" fill="soft" delay={0.8 + i * 0.15} />
          ))}
          <Box x={RX} y={570} w={360} h={60} label="sources don’t support it" labelSize="sm" tone="info" fill="soft" delay={1.6} />
          <Label x={RX} y={650} size="sm" tone="muted" wrap={360} delay={2}>
            → flag for review or say “I don’t know”
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          LLM confidence
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="accent">
          token probability: a rough signal, often overconfident
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="muted">
          check: reliability plot against the diagonal
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="info">
          detect: low key-token probability, sample disagreement, sources
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Does 0.9 mean 90%?',
  steps: [
    { caption: 'Two answers from a large language model (LLM), both given with high probability: Canberra at 0.97, and a bridge opening year at 0.95. The first is right, the second is a guess (illustrative). Can the number tell them apart?', duration: 12000 },
    { caption: 'The model’s **confidence** is the probability it gave its answer token. For the year, “1932” got 0.95 and the alternatives almost nothing.', duration: 9000 },
    { caption: 'A model is **calibrated** when confidence can be taken literally: of all answers scored 0.9, about 90% are right. On a reliability plot that is the **diagonal**.', duration: 10000 },
    { caption: 'To measure it, ask many questions with known answers, group the answers into **bins** by confidence, and measure how often each bin was actually right.', duration: 9500 },
    {
      caption: 'Plot the bins (illustrative). The curve sits **below** the diagonal: answers scored 0.95 are right only 72% of the time. Chat-tuned models are often **overconfident** like this.',
      checkpoint: {
        prompt: 'For a chat-tuned model, where will most bins land relative to the diagonal?',
        options: ['On the diagonal', 'Below it: right less often than its confidence says', 'Above it: right more often than it says'],
        answer: 1,
        explanation: 'Training to sound helpful and sure tends to push confidence up without making answers more correct, so accuracy falls short of confidence: below the diagonal.',
      },
      duration: 11500,
    },
    { caption: 'Why the signal is shaky: chat tuning rewards sounding sure; the probability rates a **wording**, not a fact, so a long answer has no single number; and “I’m 90% sure” written in words is just more generated text.', duration: 12500 },
    { caption: 'To catch likely hallucinations, combine signals: low probability on key tokens like names and numbers; **samples that disagree** when you ask several times (the five sampled years scatter here); and claims no source supports.', duration: 12000 },
    { caption: 'Interview answer: token probability is a rough confidence signal, but chat models are often overconfident and it rates wording, not truth. Check it with a reliability plot; detect hallucinations with key-token probability, sample agreement and sources.', duration: 12000 },
  ],
  Scene,
});
