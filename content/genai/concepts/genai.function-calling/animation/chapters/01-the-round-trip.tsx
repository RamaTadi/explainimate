'use client';
import { Arrow, Box, CodeBlock, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your app (its code) ink · the model info · the tool description and request accent
 *   messages in flight warning · final answer success · bad request / error danger
 * The weather values are illustrative (the function is a stand-in).
 */

const APP: [number, number] = [200, 215];
const LLM: [number, number] = [800, 215];
const OUT = (y: number): [number, number][] => [[335, y], [665, y]];
const BACK = (y: number): [number, number][] => [[665, y], [335, y]];

const SPEC = `{"name": "get_weather",
 "description": "Current weather for a city",
 "parameters": {
   "type": "object",
   "properties": {"city": {"type": "string"}},
   "required": ["city"]}}`;

const CODE = `import json
def get_weather(city):
    return {"city": city, "temp_c": 31, "rain": False}

TOOLS = {"get_weather": get_weather}
call = json.loads(reply)   # reply: the model's JSON text
result = TOOLS[call["name"]](**call["arguments"])
print(result)`;

const MSGS = [
  { who: 'user', text: 'Is it hot in Pune right now?', tone: 'ink' as const },
  { who: 'model', text: 'tool request: get_weather(city="Pune")', tone: 'accent' as const },
  { who: 'tool', text: '{"temp_c": 31, "rain": false}', tone: 'warning' as const },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;

  return (
    <>
      <SceneTitle sub="the model asks, your code runs">Function calling</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={APP[0]} y={APP[1]} w={260} h={90} label="your app" sub="Python code" tone="ink" fill="soft" glow={s === 3} glowTone="ink" />
        <Box x={LLM[0]} y={LLM[1]} w={260} h={90} label="the model" sub="reads and writes text" tone="info" fill="soft" glow={s === 2 || s === 5} glowTone="info" />

        {/* the hook */}
        <Place show={s === 0}>
          <Box x={500} y={400} w={600} h={70} tone="ink" fill="surface" label="“Is it hot in Pune right now?”" labelSize="sm" />
          <Label x={500} y={510} size="sm" tone="muted" wrap={800} delay={0.6}>
            the model only reads and writes text: it cannot look up today’s weather
          </Label>
        </Place>

        {/* 1: question + tool description go to the model */}
        {s === 1 && <Travel key="t1" path={OUT(200)} tone="warning" label="question + tools" w={220} duration={1.1} absorb />}
        <Place show={s === 1} delay={0.3}>
          <CodeBlock code={SPEC} lang="json" x={50} y={300} w={900} lineH={44} highlight={[1, 2, 5]} highlightTone="accent" title="tool description, sent with the request" />
          <Label x={500} y={660} size="sm" tone="accent" wrap={860} delay={0.9}>
            a name, what it does, and a JSON schema of its arguments
          </Label>
        </Place>

        {/* 2: the model answers with a tool request */}
        {s === 2 && <Travel key="t2" path={BACK(230)} tone="accent" label="tool request" w={180} duration={1.1} absorb />}
        <Place show={s === 2} delay={1}>
          <Box x={500} y={420} w={880} h={90} tone="accent" fill="soft" />
          <Label x={500} y={420} size="sm" mono>
            {'{"name": "get_weather", "arguments": {"city": "Pune"}}'}
          </Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820} delay={0.6}>
            not an answer for the user: a request for the app, in the schema’s shape
          </Label>
        </Place>

        {/* 3: the app runs the real function */}
        <Place show={s === 3}>
          <CodeBlock code={CODE} x={50} y={290} w={900} lineH={36} highlight={[7]} cursor={7} title="your app" />
          <Box x={500} y={692} w={700} h={56} tone="warning" fill="soft" delay={1.2} />
          <Label x={500} y={692} size="sm" mono delay={1.2}>
            {"{'city': 'Pune', 'temp_c': 31, 'rain': False}"}
          </Label>
        </Place>

        {/* 4: the result is appended and the model is called again */}
        <Place show={s === 4 || s === 5}>
          {MSGS.map((m, i) => (
            <Place key={m.who} delay={s === 4 ? 0.2 + i * 0.3 : 0}>
              <Label x={70} y={340 + i * 70} anchor="start" size="sm" tone="muted" mono>
                {m.who}
              </Label>
              <Box x={560} y={340 + i * 70} w={680} h={54} tone={m.tone} fill={i === 2 && s === 4 ? 'soft' : 'surface'} />
              <Label x={240} y={340 + i * 70} anchor="start" size="sm" mono={i > 0}>
                {m.text}
              </Label>
            </Place>
          ))}
        </Place>
        {s === 4 && <Travel key="t4" path={OUT(200)} tone="warning" label="messages + result" w={230} delay={1.3} duration={1.1} absorb />}

        {/* 5: the final answer */}
        {s === 5 && <Travel key="t5" path={BACK(230)} tone="success" label="answer" w={110} duration={1.1} absorb />}
        <Place show={s === 5} delay={1}>
          <Label x={70} y={550} anchor="start" size="sm" tone="muted" mono>
            model
          </Label>
          <Box x={560} y={550} w={680} h={54} tone="success" fill="soft" label="“Yes: 31°C and dry in Pune right now.”" labelSize="sm" />
        </Place>

        {/* 6: validate, and send errors back */}
        <Place show={s === 6}>
          <Box x={500} y={330} w={880} h={64} tone="danger" fill="soft" />
          <Label x={500} y={330} size="sm" mono>
            {'{"name": "get_weather", "arguments": {"town": "Pune"}}'}
          </Label>
          <Arrow from={[500, 365]} to={[500, 425]} tone="ink" delay={0.5} />
          <Box x={500} y={460} w={600} h={64} tone="ink" fill="surface" label="app checks it against the schema" labelSize="sm" delay={0.6} />
          <Arrow from={[500, 495]} to={[500, 555]} tone="danger" delay={1.1} />
          <Box x={500} y={590} w={760} h={64} tone="danger" fill="surface" label="tool result: error, missing required “city”" labelSize="sm" delay={1.2} />
          <Label x={500} y={680} size="sm" tone="muted" wrap={860} delay={1.8}>
            the model reads the error and sends a corrected request
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={355} anchor="start" size="sm" weight={650}>
          The tool-call round trip
        </Label>
        <Label x={90} y={410} anchor="start" size="sm" tone="accent">
          1. app sends question + tool descriptions
        </Label>
        <Label x={90} y={455} anchor="start" size="sm" tone="info">
          2. model replies with a JSON tool request
        </Label>
        <Label x={90} y={500} anchor="start" size="sm" tone="ink">
          3. app validates it and runs the function
        </Label>
        <Label x={90} y={545} anchor="start" size="sm" tone="success">
          4. result goes back; model writes the answer
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The tool-call round trip',
  steps: [
    { caption: 'A user asks: “Is it hot in Pune right now?” A large language model (LLM) only reads and writes text. On its own it cannot check today’s weather.', duration: 9000 },
    { caption: 'So the app sends the question together with a **tool description**: a function name, a sentence saying what it does, and a JSON schema listing its arguments and their types.', duration: 11000 },
    { caption: 'The model decides the tool would help. Instead of prose, it replies with a **tool request**: a small JSON object naming the function and its arguments, in the shape the schema describes.', duration: 11000 },
    {
      caption: '**Your app’s code** runs it. It parses the JSON, looks the name up in its own table of functions and calls the real `get_weather`. The model never executes anything.',
      checkpoint: {
        prompt: 'The model has written a tool request for get_weather. Who runs the function?',
        options: ['The model runs it', 'The app’s own code runs it', 'The tool runs itself when the JSON is written'],
        answer: 1,
        explanation: 'The model only produces text. The app reads that text, checks it, and calls the function itself.',
      },
      duration: 11500,
    },
    { caption: 'The app appends the result to the conversation as a **tool message** and calls the model again, sending the whole conversation: question, request and result.', duration: 10000 },
    { caption: 'Now the model has the fact it needed. It reads the result and writes the final answer for the user: 31°C and dry.', duration: 8500 },
    { caption: 'The model can get it wrong, here with an argument called `town` instead of `city`. The app **validates** every request against the schema and sends the error back as the tool result, so the model can fix it.', duration: 12000 },
    { caption: 'Interview answer: I describe each tool with a name, description and schema. The model replies with a JSON request; my code validates and runs it, then sends the result back so the model can answer.', duration: 11000 },
  ],
  Scene,
});
