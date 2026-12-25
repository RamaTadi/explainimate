'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training data info · foundation model accent · apps built on it success
 *   closed / API-only warning · open-weight success · your own app ink · risks danger
 */

const OLD = ['spam filter', 'translator', 'summariser', 'sentiment'];
const APPS = ['chat assistant', 'code helper', 'translator', 'image captions'];
const appX = (i: number) => 140 + i * 240;

const CLOSED = ['no hardware to run', 'data leaves your network', 'provider controls changes'];
const OPEN = ['data can stay in-house', 'you control the version', 'you run the GPUs and ops'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const base = c.during(1, 3);
  const doors = c.during(4, 6);

  return (
    <>
      <SceneTitle sub="pretrain one big model, reuse it everywhere">Foundation models</SceneTitle>

      {/* step 0: one model per task */}
      {OLD.map((o, i) => (
        <Box key={`d-${o}`} x={appX(i)} y={260} w={200} h={54} label="own data" labelSize="xs" tone="info" fill="soft" show={s === 0} delay={i * 0.15} />
      ))}
      {OLD.map((o, i) => (
        <Arrow key={`a-${o}`} from={[appX(i), 290]} to={[appX(i), 380]} tone="faint" show={s === 0} delay={0.3 + i * 0.15} />
      ))}
      {OLD.map((o, i) => (
        <Box key={`m-${o}`} x={appX(i)} y={420} w={200} h={70} label={o} sub="own model" labelSize="sm" show={s === 0} delay={0.5 + i * 0.15} />
      ))}
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.2}>the old way: every task trains its own model from scratch</Label>

      {/* steps 1–3: one base, many uses */}
      <Box x={500} y={190} w={560} h={54} label="broad data: text, code, images" labelSize="sm" tone="info" fill="soft" show={base} />
      <Travel key={`pre-${s}`} path={[[500, 218], [500, 290]]} label="pretrain" tone="info" show={s === 1} duration={0.9} absorb />
      <Box x={500} y={350} w={380} h={110} radius={16} label="foundation model" sub="trained once" tone="accent" fill="soft" glow={s === 1} show={base} delay={s === 1 ? 0.8 : 0} />
      {APPS.map((a, i) => (
        <Arrow key={`b-${a}`} from={[500, 405]} to={[appX(i), 530]} tone="faint" show={c.during(2, 3)} delay={i * 0.12} />
      ))}
      {APPS.map((a, i) => (
        <Travel key={`t-${a}-${s}`} path={[[500, 405], [appX(i), 530]]} label="adapt" tone="accent" show={s === 2} delay={0.3 + i * 0.25} duration={0.8} absorb />
      ))}
      {APPS.map((a, i) => (
        <Box key={`app-${a}`} x={appX(i)} y={565} w={210} h={62} label={a} labelSize="sm" tone="success" fill="soft" show={c.during(2, 3)} glow={s === 3} glowTone="danger" delay={s === 2 ? 1 + i * 0.25 : 0} />
      ))}
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 2} delay={2.2}>adapt by prompting, or by a little extra training (fine-tuning)</Label>
      <Label x={500} y={660} size="sm" tone="danger" wrap={860} show={s === 3}>a gap or bias in the base shows up in every app</Label>

      {/* steps 4–6: two doors */}
      <Swimlane x={40} y={150} w={445} h={560} title="Closed (API-only)" tone="warning" show={doors} active={s === 4} dim={s === 6} />
      <Swimlane x={515} y={150} w={445} h={560} title="Open-weight" tone="success" show={doors} active={s === 5 || s === 6} dim={s === 4} delay={0.1} />

      <Box x={262} y={260} w={260} h={60} label="your app" labelSize="sm" show={doors} />
      <Box x={262} y={430} w={300} h={90} label="provider's servers" sub="weights stay here" labelSize="sm" tone="warning" fill="soft" show={doors} />
      <Arrow from={[230, 292]} to={[230, 383]} tone="faint" show={doors} />
      <Arrow from={[295, 383]} to={[295, 292]} tone="faint" show={doors} />
      <Travel key={`req-${s}`} path={[[230, 292], [230, 383]]} label="your text" tone="ink" w={130} show={s === 4} duration={0.9} absorb />
      <Travel key={`res-${s}`} path={[[295, 383], [295, 292]]} label="answer" tone="warning" show={s === 4} delay={1.1} duration={0.9} absorb />
      <Label x={318} y={338} anchor="start" size="xs" tone="faint" show={doors}>{'API call over\nthe internet'}</Label>

      <Box x={737} y={260} w={260} h={60} label="published weights" labelSize="sm" tone="success" fill="soft" show={doors} />
      <Box x={737} y={430} w={300} h={90} label="your own servers" sub="your app + the model" labelSize="sm" show={doors} />
      <Arrow from={[737, 292]} to={[737, 383]} tone="faint" show={doors} />
      <Travel key={`dl-${s}`} path={[[737, 292], [737, 383]]} label="download" tone="success" show={s === 5} duration={1} absorb />

      {CLOSED.map((t, i) => (
        <Label key={t} x={262} y={540 + i * 44} size="sm" tone={i === 0 ? 'success' : 'danger'} show={doors} delay={s === 4 ? 1.6 + i * 0.2 : 0}>{t}</Label>
      ))}
      {OPEN.map((t, i) => (
        <Label key={t} x={737} y={540 + i * 44} size="sm" tone={i === 2 ? 'danger' : 'success'} show={c.during(5, 6)} delay={s === 5 ? 1.2 + i * 0.2 : 0}>{t}</Label>
      ))}
      <Box x={737} y={430} w={320} h={110} tone="success" fill="none" glow={s === 6} glowTone="success" show={s === 6} />

      {/* summary */}
      <Box x={500} y={420} w={860} h={280} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} show={c.at(7)}>One base, two doors</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        A foundation model is pretrained once on broad data and adapted to many tasks. Closed models are reached through an API; open-weight models are downloaded and run yourself.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One base, many uses',
  steps: [
    { caption: 'The old way: every task gets its own model. A spam filter, a translator and a summariser are each trained separately on their own labelled data.', duration: 10000 },
    { caption: 'A **foundation model** flips this. One large model is **pretrained**, meaning trained first, on a huge and varied mix of text, code and sometimes images.', duration: 10500 },
    { caption: 'That one base powers many apps. You adapt it by **prompting**, writing instructions in the input, or by **fine-tuning**, a little extra training on your own examples.', duration: 11500 },
    { caption: 'It works because broad pretraining already taught general skills. The catch: every app inherits the base model\'s gaps and biases.', duration: 9500 },
    { caption: 'Two ways to get one. A **closed** model stays on the provider\'s servers. Your app sends text through their **API**, an address your program calls, and gets the answer back.', duration: 11500 },
    { caption: 'An **open-weight** model publishes its **weights**, the learned numbers. You download them and run the model yourself. Open-weight is not always fully open source: the training data may stay private.', duration: 12500 },
    {
      caption: 'Only self-hosting keeps every prompt inside the hospital, so the open-weight door fits. The price is running the hardware and operations yourself.',
      checkpoint: {
        prompt: 'A hospital must keep all patient text on its own servers. Which door fits?',
        options: ['Closed model through an API', 'Open-weight model, self-hosted'],
        answer: 1,
        explanation: 'With an API, the text travels to the provider. Running open weights on your own servers keeps the data in-house.',
      },
      duration: 10000,
    },
    { caption: 'Interview answer: a foundation model is one large model pretrained on broad data and adapted to many tasks. Closed models are used through an API; open-weight models are downloaded and self-hosted, trading convenience for control.', duration: 13000 },
  ],
  Scene,
});
