'use client';
import { Arrow, Box, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const L = 255; // left column centre
const R = 745; // right column centre

function Scene() {
  const c = useLessonClock();
  const diagrams = c.during(0, 6);
  return (
    <>
      <SceneTitle sub="write the rules yourself, or learn them from examples">What is machine learning?</SceneTitle>

      {/* traditional programming */}
      <Dim when={c.during(3, 6)} to={0.35}>
        <Label x={L} y={165} size="sm" weight={650} tone="muted" show={diagrams}>
          traditional programming
        </Label>
        <Box x={L - 95} y={250} w={170} h={70} label="rules" sub="written by you" labelSize="sm" tone="info" fill="soft" show={diagrams} />
        <Box x={L + 95} y={250} w={170} h={70} label="data" sub="an email" labelSize="sm" show={diagrams} />
        <Arrow from={[L - 95, 285]} to={[L - 30, 345]} tone="faint" show={diagrams} />
        <Arrow from={[L + 95, 285]} to={[L + 30, 345]} tone="faint" show={diagrams} />
        <Box x={L} y={380} w={240} h={70} label="program" labelSize="sm" show={diagrams} />
        <Arrow from={[L, 415]} to={[L, 465]} tone="faint" show={diagrams} />
        <Box x={L} y={500} w={240} h={70} label="answers" sub="spam / not spam" labelSize="sm" show={diagrams} />
      </Dim>

      {/* where hand-written rules break */}
      <Box x={L} y={610} w={440} h={56} label={'"Fr3e prize!!"  →  not spam  ✗'} mono labelSize="sm" tone="danger" fill="soft" show={c.during(1, 2)} />
      <Box x={L} y={680} w={440} h={56} label={'"free for lunch?"  →  spam  ✗'} mono labelSize="sm" tone="danger" fill="soft" show={c.during(1, 2)} delay={0.2} />
      <Label x={R} y={300} size="sm" mono tone="info" show={c.during(2, 2)}>
        {'if "FREE" in text: spam'}
      </Label>
      <Label x={R} y={345} size="sm" mono tone="info" show={c.during(2, 2)} delay={0.15}>
        {'if "fr3e" in text: spam'}
      </Label>
      <Label x={R} y={390} size="sm" mono tone="info" show={c.during(2, 2)} delay={0.3}>
        {'if "lunch" in text: not spam'}
      </Label>
      <Label x={R} y={450} size="sm" tone="danger" weight={650} wrap={420} show={c.during(2, 2)} delay={0.45}>
        the list never ends, and spammers adapt
      </Label>

      {/* machine learning */}
      <Label x={R} y={165} size="sm" weight={650} tone="accent" show={c.during(3, 6)}>
        machine learning
      </Label>
      <Box x={R - 95} y={250} w={170} h={70} label="data" sub="10,000 emails" labelSize="sm" show={c.during(3, 6)} />
      <Box x={R + 95} y={250} w={170} h={70} label="answers" sub="spam / not spam" labelSize="sm" tone="success" fill="soft" show={c.during(3, 6)} />
      <Arrow from={[R - 95, 285]} to={[R - 30, 345]} tone="faint" show={c.during(3, 6)} />
      <Arrow from={[R + 95, 285]} to={[R + 30, 345]} tone="faint" show={c.during(3, 6)} />
      <Box x={R} y={380} w={240} h={70} label="learning" labelSize="sm" show={c.during(3, 6)} />
      <Arrow from={[R, 415]} to={[R, 465]} tone="accent" show={c.during(3, 6)} />
      <Box x={R} y={500} w={240} h={70} label="model" sub="the rules, learned" labelSize="sm" tone="accent" fill="soft" glow={c.during(3, 3)} show={c.during(3, 6)} />

      {/* using the model on a new email */}
      <Box x={R} y={620} w={460} h={56} label={'"Fr3e prize!!"  →  spam 0.97'} mono labelSize="sm" tone="success" fill="soft" show={c.during(4, 4)} />

      {/* retraining when the world changes */}
      <Box x={R} y={630} w={300} h={70} label="new labelled examples" labelSize="sm" tone="warning" fill="soft" show={c.during(6, 6)} />
      <Arrow from={[R + 150, 630]} to={[R + 120, 395]} bend={0.35} tone="warning" label="retrain" labelOffset={-34} show={c.during(6, 6)} />

      {/* when to use it */}
      <Box x={L} y={360} w={440} h={330} tone="success" fill="none" show={c.during(7, 7)} />
      <Label x={L} y={230} size="md" weight={650} tone="success" show={c.during(7, 7)}>
        use ML when
      </Label>
      <Label x={L} y={390} size="sm" lineHeight={1.6} show={c.during(7, 7)}>
        {'rules too many or unknown\nmany examples with answers\npatterns change over time'}
      </Label>
      <Box x={R} y={360} w={440} h={330} tone="danger" fill="none" show={c.during(7, 7)} delay={0.15} />
      <Label x={R} y={230} size="md" weight={650} tone="danger" show={c.during(7, 7)} delay={0.15}>
        skip ML when
      </Label>
      <Label x={R} y={390} size="sm" lineHeight={1.6} show={c.during(7, 7)} delay={0.15}>
        {'a few exact rules work\n(tax rates, sorting)\nno data to learn from\nanswers must be guaranteed'}
      </Label>

      {/* the one-liner */}
      <Box x={500} y={300} w={640} h={100} label="rules + data → answers" sub="traditional programming" tone="info" fill="soft" show={c.at(8)} />
      <Box x={500} y={460} w={640} h={100} label="data + answers → rules" sub="machine learning" tone="accent" fill="soft" glow show={c.at(8)} delay={0.2} />
    </>
  );
}

export default defineChapter({
  title: 'Rules versus examples',
  steps: [
    { caption: 'Task: decide whether an email is spam. In **traditional programming** a person writes the rules, and the program applies them to each email to produce an answer.' },
    { caption: 'A rule like "contains FREE means spam" breaks fast. It misses `Fr3e prize!!` and wrongly flags a friend asking "free for lunch?".' },
    { caption: 'So you add more rules, and more. The list never ends, rules start to clash, and spammers change their tricks faster than you can write them.' },
    { caption: '**Machine learning (ML)** flips it. You give the computer many examples **with the right answers**, and a learning algorithm finds the rules itself. The result is a **model**.', duration: 9000 },
    { caption: 'The model then handles emails it has never seen, scoring this new one as 0.97 likely spam, because it combines many small signals instead of one keyword.' },
    {
      caption: 'Next month spammers invent a new trick.',
      checkpoint: {
        prompt: 'How does each approach catch the new trick?',
        options: ['Traditional: someone writes a new rule. ML: add labelled examples of it and retrain', 'Both adapt on their own', 'ML never needs updating'],
        answer: 0,
        explanation: 'A model only knows what its examples showed it. It improves when you give it new labelled examples and train again.',
      },
    },
    { caption: 'You label some new spam and **retrain**. The model updates its learned rules from data, with no one rewriting code. A model is only as good as the examples it learned from.' },
    { caption: 'Use ML when the rules are too many or unknown, you have many examples with answers, and patterns shift. Skip it when a few exact rules already work, there is no data, or every answer must be guaranteed.', duration: 10000 },
    { caption: 'The interview line: traditional programming turns rules and data into answers; machine learning turns data and answers into rules, a model that generalises to new cases and is retrained as the data changes.' },
  ],
  Scene,
});
