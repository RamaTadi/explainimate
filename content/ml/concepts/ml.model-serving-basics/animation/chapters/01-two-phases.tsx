'use client';
import { Arrow, Box, Dim, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training data / training phase info · the saved model accent
 *   batch serving warning · real-time serving success · requests / data in flight follow their owner
 * Times (nightly, milliseconds) are typical, illustrative values.
 */

const TRAIN_Y = 250;
const BATCH_Y = 515;
const RT_Y = 665;
const DB: [number, number] = [140, TRAIN_Y];
const TRAINER: [number, number] = [440, TRAIN_Y];
const MODEL: [number, number] = [790, TRAIN_Y];
const B_MODEL: [number, number] = [480, BATCH_Y];
const RT_MODEL: [number, number] = [480, RT_Y];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const compare = c.during(6, 6);
  const deployed = c.at(2);
  const batchOn = c.at(3);
  const rtOn = c.at(4);

  return (
    <>
      <SceneTitle sub="learn once, then predict on every new case">Training vs inference</SceneTitle>

      <Dim when={compare || final} to={final ? 0.08 : 0.12}>
        {/* training lane */}
        <Swimlane x={30} y={140} w={940} h={200} title="training: rare, offline, slow is fine" tone="info" active={s === 1} />
        <NetNode kind="db" x={DB[0]} y={DB[1] + 10} size={90} tone="info" label="labelled data" />
        <Box x={TRAINER[0]} y={TRAINER[1] + 10} w={290} h={90} fill="soft" tone="info" label="train" labelSize="sm" sub="hours, on millions of rows" glow={s === 1} glowTone="info" />
        <Arrow from={[DB[0] + 50, DB[1] + 10]} to={[TRAINER[0] - 145, TRAINER[1] + 10]} tone="info" />
        <Arrow from={[TRAINER[0] + 145, TRAINER[1] + 10]} to={[MODEL[0] - 100, MODEL[1] + 10]} tone="info" show={c.at(1)} />
        <Box x={MODEL[0]} y={MODEL[1] + 10} w={200} h={80} fill="soft" tone="accent" label="model file" labelSize="sm" sub="saved parameters" show={c.at(1)} delay={s === 1 ? 2.2 : 0} glow={s === 1} />
        {s === 1 &&
          [0, 1, 2, 3].map((k) => (
            <Travel key={`row${k}`} path={[[DB[0] + 50, DB[1] + 10], [TRAINER[0] - 145, TRAINER[1] + 10]]} label="rows" tone="info" duration={0.8} delay={0.2 + k * 0.35} absorb />
          ))}

        {/* inference lane */}
        <Swimlane x={30} y={360} w={940} h={370} title="inference: constant, one prediction per new case" tone="ink" show={c.at(0)} active={s >= 2} />
        <Travel key="deploy-b" path={[[MODEL[0], MODEL[1] + 50], [MODEL[0], 380], [B_MODEL[0], 380], [B_MODEL[0], BATCH_Y - 35]]} label="copy" tone="accent" duration={1.4} delay={0.3} absorb show={s === 2} />
        <Travel key="deploy-r" path={[[MODEL[0], MODEL[1] + 50], [MODEL[0], 380], [880, 380], [880, RT_Y], [RT_MODEL[0] + 100, RT_Y]]} label="copy" tone="accent" duration={1.8} delay={0.6} absorb show={s === 2} />

        {/* batch row */}
        <Label x={60} y={BATCH_Y - 52} anchor="start" size="sm" weight={650} tone="warning" show={deployed}>
          batch serving
        </Label>
        <Box x={170} y={BATCH_Y} w={200} h={64} fill="soft" tone="warning" label="nightly job" labelSize="sm" sub="all customers" show={deployed} />
        <Box x={B_MODEL[0]} y={B_MODEL[1]} w={200} h={64} fill="soft" tone="accent" label="model" labelSize="sm" show={deployed} delay={s === 2 ? 1.6 : 0} />
        <Box x={800} y={BATCH_Y} w={220} h={64} fill="soft" tone="warning" label="score table" labelSize="sm" sub="app looks scores up" show={batchOn} delay={s === 3 ? 2.4 : 0} glow={s === 3} glowTone="warning" />
        <Arrow from={[270, BATCH_Y]} to={[380, BATCH_Y]} tone="warning" show={deployed} />
        <Arrow from={[580, BATCH_Y]} to={[690, BATCH_Y]} tone="warning" show={batchOn} />
        {s === 3 &&
          [0, 1, 2].map((k) => (
            <Travel key={`b${k}`} path={[[270, BATCH_Y], [380, BATCH_Y]]} label="1M rows" tone="warning" duration={0.7} delay={0.2 + k * 0.4} absorb />
          ))}
        {s === 3 && <Travel key="bout" path={[[580, BATCH_Y], [690, BATCH_Y]]} label="scores" tone="warning" duration={0.7} delay={1.6} absorb />}

        {/* real-time row */}
        <Label x={60} y={RT_Y - 62} anchor="start" size="sm" weight={650} tone="success" show={deployed}>
          real-time serving
        </Label>
        <NetNode kind="user" x={170} y={RT_Y + 10} size={70} tone="success" show={deployed} />
        <Box x={RT_MODEL[0]} y={RT_MODEL[1]} w={200} h={64} fill="soft" tone="accent" label="model endpoint" labelSize="sm" show={deployed} delay={s === 2 ? 2.2 : 0} glow={s === 5} />
        <Arrow from={[215, RT_Y - 8]} to={[380, RT_Y - 8]} tone="success" show={rtOn} />
        <Arrow from={[380, RT_Y + 22]} to={[215, RT_Y + 22]} tone="success" show={rtOn} />
        {(s === 4 || s === 5) && <Travel key={`req${s}`} path={[[215, RT_Y - 8], [380, RT_Y - 8]]} label={s === 5 ? 'payment' : 'request'} tone="success" duration={0.8} delay={0.3} absorb />}
        {(s === 4 || s === 5) && <Travel key={`res${s}`} path={[[380, RT_Y + 22], [215, RT_Y + 22]]} label={s === 5 ? 'fraud?' : 'answer'} tone="success" duration={0.8} delay={1.4} glow={s === 5} absorb />}
        <Label x={610} y={RT_Y - 15} anchor="start" size="sm" tone="success" wrap={340} show={rtOn} delay={s === 4 ? 2 : 0}>
          fresh inputs, answer in milliseconds
        </Label>
        <Label x={610} y={RT_Y + 45} anchor="start" size="xs" tone="muted" wrap={320} show={s === 5} delay={2.2}>
          the payment did not exist last night
        </Label>
      </Dim>

      {/* trade-offs */}
      <Box x={270} y={430} w={420} h={400} fill="soft" tone="warning" show={compare} />
      <Label x={270} y={275} size="md" weight={650} tone="warning" show={compare}>
        batch
      </Label>
      <Label x={270} y={450} size="sm" wrap={380} lineHeight={1.55} show={compare}>
        {'inputs known in advance\nstale until the next run\nhours are fine\nsimple and cheap'}
      </Label>
      <Box x={730} y={430} w={420} h={400} fill="soft" tone="success" show={compare} delay={0.15} />
      <Label x={730} y={275} size="md" weight={650} tone="success" show={compare} delay={0.15}>
        real-time
      </Label>
      <Label x={730} y={450} size="sm" wrap={380} lineHeight={1.55} show={compare} delay={0.15}>
        {'inputs arrive with the request\nfresh, up to the moment\nmust answer fast\nalways-on servers'}
      </Label>

      <Box x={500} y={430} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={375} size="md" wrap={780} show={final}>
        Train rarely offline, infer on every case
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Batch precomputes predictions on a schedule; real-time answers each request as it arrives.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Train once, predict many times',
  steps: [
    { caption: 'A model lives two lives. **Training** learns its numbers from labelled data. **Inference** uses the finished model to predict on new cases.', duration: 8000 },
    { caption: 'Training runs rarely, for example once a week, on millions of rows. It can take hours because nobody is waiting. The result is a saved **model file**.', duration: 9000 },
    { caption: 'The model file is copied to where predictions are needed. **Serving** means making its predictions available to the product, and there are two common shapes.', duration: 8500 },
    { caption: '**Batch serving**: a scheduled job, say every night, scores every customer at once and writes the scores to a table. The app simply looks a score up the next day.', duration: 9500 },
    { caption: '**Real-time serving**: the model sits behind an **endpoint**, a server that answers requests. A request arrives with fresh inputs and the prediction returns within milliseconds. That delay is the **latency**.', duration: 10500 },
    {
      caption: 'A card payment must be checked for fraud while the customer waits. The payment did not exist when last night’s batch ran, so only **real-time** serving can score it.',
      checkpoint: {
        prompt: 'A card payment must be checked for fraud before it is approved. Which serving style fits?',
        options: ['Batch: score all payments every night', 'Real-time: score each payment as it arrives'],
        answer: 1,
        explanation: 'The payment is created at the moment of the request, so no nightly job could have scored it. The answer is needed within the payment flow, so it must be real-time.',
      },
      duration: 10000,
    },
    { caption: 'The trade-off: batch is simple and cheap but only as fresh as its last run, and needs inputs known in advance. Real-time is fresh but needs always-on servers and inputs that can be computed fast.', duration: 11000 },
    { caption: 'Interview answer: training fits the parameters once, offline; inference applies the saved model to new inputs. Batch serving precomputes predictions on a schedule; real-time serving answers each request with low latency.', duration: 10000 },
  ],
  Scene,
});
