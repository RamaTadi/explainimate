'use client';
import { Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Thought (model reasoning) info · Action (tool call) accent · Observation (real result, written by the app) warning
 *   Answer success · a guess or a failed call danger
 * The temperature is illustrative.
 */

interface Line {
  tag: string;
  text: string;
  tone: Tone;
  at: number;
  mono?: boolean;
}
const LINES: Line[] = [
  { tag: 'Thought', text: 'The Taj Mahal is in Agra. I need Agra’s temperature now.', tone: 'info', at: 2 },
  { tag: 'Action', text: 'get_weather("Agra")', tone: 'accent', at: 3, mono: true },
  { tag: 'Observation', text: '34°C, clear', tone: 'warning', at: 4, mono: true },
  { tag: 'Thought', text: '34 is above 30, so the answer is yes.', tone: 'info', at: 5 },
  { tag: 'Answer', text: 'Yes, it is 34°C in Agra right now.', tone: 'success', at: 5 },
];
const LY = (i: number) => 280 + i * 72;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const transcript = s >= 2 && s <= 7;

  return (
    <>
      <SceneTitle sub="reason + act, interleaved">ReAct</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={180} w={900} h={60} tone="ink" fill="soft" />
        <Label x={500} y={180} size="sm">
          “Is it above 30°C right now in the city where the Taj Mahal is?”
        </Label>
        <Label x={500} y={270} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.5}>
          needs one step of reasoning (which city?) and one live fact (its temperature)
        </Label>

        {/* 1: reasoning only vs acting only */}
        <Place show={s === 1}>
          <Box x={270} y={450} w={420} h={300} tone="danger" fill="surface" />
          <Label x={270} y={335} size="sm" weight={650} tone="info">
            reasoning only
          </Label>
          <Label x={270} y={445} size="sm" wrap={370}>
            “It’s in Agra. Agra is usually hot, so about 32°C. Yes.”
          </Label>
          <Label x={270} y={555} size="sm" tone="danger" wrap={370} delay={0.8}>
            the temperature is a guess
          </Label>
          <Box x={730} y={450} w={420} h={300} tone="danger" fill="surface" delay={0.4} />
          <Label x={730} y={335} size="sm" weight={650} tone="accent" delay={0.4}>
            acting only
          </Label>
          <Label x={730} y={445} size="sm" mono wrap={370} delay={0.4}>
            get_weather("Taj Mahal")
          </Label>
          <Label x={730} y={555} size="sm" tone="danger" wrap={370} delay={1.2}>
            error: not a city
          </Label>
        </Place>

        {/* the ReAct transcript */}
        <Place show={transcript}>
          {LINES.map((l, i) => (
            <Place key={i} show={s >= l.at} delay={s === l.at ? (l.tag === 'Observation' ? 1.3 : l.tag === 'Answer' ? 1 : 0.2) : 0}>
              <Label x={60} y={LY(i)} anchor="start" size="sm" weight={650} tone={l.tone}>
                {`${l.tag}:`}
              </Label>
              <Label x={240} y={LY(i)} anchor="start" size="sm" mono={l.mono}>
                {l.text}
              </Label>
            </Place>
          ))}
          <Label x={940} y={LY(1)} anchor="end" size="sm" tone="muted" show={s === 3} delay={0.8}>
            model stops here
          </Label>
        </Place>
        {s === 4 && <Travel key="obs" path={[[940, LY(1) + 10], [940, LY(2)], [520, LY(2)]]} tone="warning" label="tool result" w={150} duration={1.2} absorb />}
        <Label x={940} y={LY(2) + 50} anchor="end" size="sm" tone="warning" show={s === 4} delay={1.4}>
          written by the app, not the model
        </Label>

        {/* 6: what each part buys */}
        <Place show={s === 6}>
          <Box x={500} y={LY(5) + 15} w={880} h={70} tone="info" fill="soft" />
          <Label x={500} y={LY(5) + 15} size="sm" wrap={840}>
            thoughts choose the action and argument; observations ground the next thought
          </Label>
        </Place>
        <Place show={s === 7}>
          <Box x={500} y={LY(5) + 15} w={880} h={70} tone="accent" fill="soft" />
          <Label x={500} y={LY(5) + 15} size="sm" wrap={840}>
            many agents today: the same loop, with structured tool calls instead of “Action:” text
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          ReAct
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="info">
          Thought: decide what to do next
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="accent">
          Action: call a tool, then stop
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="warning">
          Observation: the app pastes the real result
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Thought, action, observation',
  steps: [
    { caption: 'A question that needs two things: one step of **reasoning** (which city is the Taj Mahal in?) and one **live fact** (its temperature right now).', duration: 9000 },
    { caption: 'Reasoning alone works out “Agra” but then **guesses** the temperature. Acting alone calls a tool without thinking and passes “Taj Mahal”, which is not a city. Each half fails.', duration: 11500 },
    { caption: '**ReAct**, short for *reason + act*, combines them. First the model writes a **Thought**: what it knows and what it needs next.', duration: 9500 },
    { caption: 'Then an **Action**: a tool call with the right argument, chosen by that thought. Here the model **stops writing** and hands control to the app.', duration: 9500 },
    {
      caption: 'The app runs `get_weather("Agra")` and pastes the result as the **Observation**. The app writes this line, so it is a real result, not something the model made up.',
      checkpoint: {
        prompt: 'The model has written its Action and stopped. Who writes the Observation line?',
        options: ['The model, predicting what the tool would say', 'The app, by running the tool and pasting its real output', 'Nobody: the next Thought comes straight away'],
        answer: 1,
        explanation: 'If the model wrote it, the observation could be invented. The app runs the tool and pastes the true output, which grounds the next thought.',
      },
      duration: 11500,
    },
    { caption: 'The app calls the model again with the whole transcript. A new **Thought** uses the real number: 34 is above 30. The model writes the final **Answer**.', duration: 10000 },
    { caption: 'Each part covers the other’s weakness. Thoughts pick the **right action**; observations keep the reasoning **grounded in facts**. And the transcript shows why each action was chosen, which helps debugging.', duration: 11500 },
    { caption: 'Many agents today keep this idea but use structured tool calls (function calling) instead of “Action:” text lines. It costs more tokens and calls, and a wrong thought can still mislead, so step limits still apply.', duration: 12000 },
    { caption: 'Interview answer: ReAct interleaves reasoning and acting. The model writes a thought and a tool action; the app pastes the real observation; repeat until an answer. No guessing facts, no blind tool calls.', duration: 11000 },
  ],
  Scene,
});
