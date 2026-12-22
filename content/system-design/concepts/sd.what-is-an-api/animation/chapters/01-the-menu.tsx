'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   calling app info · the API contract (the menu) accent · hidden internals muted
 *   request in flight warning · response in flight success · a rejected request danger
 * The temperature in the response is illustrative.
 */

const APP: [number, number] = [140, 370];
const API: [number, number] = [420, 370];
const SRV: [number, number] = [700, 330];
const DB: [number, number] = [870, 330];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 7;
  const libStep = s === 8;
  const kitchen = s >= 1 && main;

  return (
    <>
      <SceneTitle sub="a published list of requests and promised answers">What an API is</SceneTitle>

      {/* the calling app */}
      <NetNode kind="client" x={APP[0]} y={APP[1]} label="weather app" tone="info" show={main} glow={s === 5} />

      {/* the kitchen: hidden internals */}
      <Swimlane x={590} y={180} w={380} h={330} title="hidden internals" sub={s === 7 ? 'database replaced' : 'code + data'} tone="muted" show={kitchen} active={s === 4 || s === 7} />
      <NetNode kind="server" x={SRV[0]} y={SRV[1] + 60} size={90} label="code" tone="muted" show={kitchen} delay={0.2} />
      <NetNode kind="db" x={DB[0]} y={DB[1] + 60} size={90} label={s === 7 ? 'new database' : 'database'} tone={s === 7 ? 'success' : 'muted'} glow={s === 7} show={kitchen} delay={0.3} />

      {/* the menu: the API */}
      <Box x={API[0]} y={API[1]} w={250} h={230} tone="accent" fill="soft" tag="API: the menu" show={s >= 2 && main} glow={s === 2 || s === 7}>
        <Label x={0} y={-62} size="xs" mono tone="ink" anchor="middle">GET /weather?city=</Label>
        <Label x={0} y={-30} size="xs" tone="muted">current temperature</Label>
        <Label x={0} y={26} size="xs" mono tone="ink" anchor="middle">GET /forecast?city=</Label>
        <Label x={0} y={58} size="xs" tone="muted">the next days</Label>
      </Box>
      <Label x={API[0]} y={235} size="sm" tone="muted" show={s === 1} delay={0.3} wrap={240}>
        the app cannot reach inside
      </Label>

      {/* step 3-4: a request that matches the menu */}
      {s === 3 && <Travel key="req" path={[[APP[0] + 60, APP[1] + 160], [API[0], APP[1] + 160]]} label="GET /weather?city=Paris" size="xs" tone="warning" glow delay={0.5} duration={1.6} />}
      {s === 4 && <Travel key="in" path={[[API[0] + 130, APP[1]], [SRV[0] - 50, SRV[1] + 60]]} label="weather(Paris)" size="xs" tone="warning" absorb delay={0.4} duration={1.2} />}
      {s === 4 && <Travel key="db" path={[[SRV[0] + 45, SRV[1] + 60], [DB[0] - 45, DB[1] + 60]]} size="xs" tone="warning" absorb delay={1.7} duration={0.8} />}

      {/* step 5: structured data comes back */}
      {s === 5 && <Travel key="res" path={[[API[0], APP[1] + 160], [APP[0] + 60, APP[1] + 160]]} label="JSON" tone="success" glow delay={0.4} duration={1.4} />}
      <CodeBlock x={110} y={590} w={560} lang="json" code={'{"city": "Paris", "temp_c": 18}'} title="response (JSON)" show={s === 5} delay={1.6} />

      {/* step 6: off the menu is rejected */}
      {s === 6 && <Travel key="bad" path={[[APP[0] + 60, APP[1] + 160], [API[0] - 125, APP[1] + 160]]} label="GET /database/users" size="xs" tone="danger" delay={0.4} duration={1.4} />}
      <Box x={API[0]} y={620} w={300} h={56} label="404: not on the menu" labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={1.9} />

      {/* step 7: internals change, the contract does not */}
      <Label x={API[0]} y={560} size="sm" tone="success" show={s === 7} delay={1} wrap={460}>
        same menu, app still works
      </Label>

      {/* step 8: library vs web API */}
      <Swimlane x={50} y={160} w={430} h={460} title="library: inside your program" tone="info" show={libStep} active />
      <CodeBlock x={62} y={260} w={406} code={'import math\nmath.sqrt(16)  # returns 4.0'} show={libStep} delay={0.3} />
      <Label x={265} y={480} size="sm" tone="muted" wrap={360} show={libStep} delay={0.8}>
        a normal function call, same process, no network
      </Label>
      <Swimlane x={520} y={160} w={430} h={460} title="web API: over the network" tone="accent" show={libStep} active delay={0.2} />
      <NetNode kind="client" x={610} y={350} size={90} label="your app" tone="info" show={libStep} delay={0.4} />
      <NetNode kind="server" x={860} y={350} size={90} label="their server" tone="muted" show={libStep} delay={0.5} />
      {libStep && <Travel key="net" path={[[660, 330], [810, 330]]} label="HTTP" size="xs" tone="warning" delay={1.2} duration={1.4} />}
      <Label x={735} y={520} size="sm" tone="muted" wrap={360} show={libStep} delay={1.8}>
        can be slow or fail: plan for it
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 9} delay={0.2}>
        An API is a contract: the requests a program accepts and the responses it promises. Callers depend only on the contract.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The menu',
  steps: [
    { caption: 'A weather app needs today\'s temperature. The data lives in a weather company\'s systems, which the app\'s authors have never seen.', duration: 9000 },
    { caption: 'Those systems are **hidden internals**: their code and their database. Like a restaurant kitchen, the app cannot walk in and help itself.', duration: 9500 },
    { caption: 'Instead the company publishes a **menu**: the exact requests it accepts and what each returns. That published contract is the **API**, the application programming interface.', duration: 11000 },
    { caption: 'The app orders from the menu: `GET /weather?city=Paris`. It only has to know the request\'s shape, not how the answer is made.', duration: 9500 },
    { caption: 'Behind the API the hidden code does the real work, reading its database. The app never sees any of this.', duration: 9000 },
    { caption: 'The answer comes back as **structured data**, here **JSON**: a text format of names and values that code can read directly.', duration: 10000 },
    {
      caption: 'Now the app asks for something that is not on the menu: the raw user table. The API **rejects** it. The internals stay protected.',
      duration: 10500,
      checkpoint: {
        prompt: 'The app sends a request that is not in the published API, asking to read the database directly. What happens?',
        options: ['The API passes it to the database', 'The API rejects it', 'The API returns the whole database'],
        answer: 1,
        explanation: 'Only the requests listed in the contract are served. Anything else is refused, which keeps the internals private.',
      },
    },
    { caption: 'The company swaps its database for a new one. The menu is unchanged, so the app keeps working. Callers depend on the **contract**, not on the internals.', duration: 11000 },
    { caption: 'API vs **library**: a library is code you load into your own program and call as normal functions. A **web API** runs on another server and is called over the network, so a call can be slow or fail.', duration: 12500 },
    { caption: 'The interview answer: an API is a contract of accepted requests and promised responses. Callers depend only on it, so the provider can change its insides; a web API is called over the network, a library inside your program.', duration: 12000 },
  ],
  Scene,
});
