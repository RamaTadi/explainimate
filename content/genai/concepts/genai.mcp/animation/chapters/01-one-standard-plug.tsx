'use client';
import { Arrow, Box, Counter, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   AI apps (MCP clients) info · tools (MCP servers) accent · the shared protocol success
 *   custom one-off wiring muted · messages in flight warning · risk danger
 * App, tool and issue names are illustrative; the messages are simplified.
 */

const APPS = ['chat app', 'code editor', 'support bot'];
const TOOLS = ['code hosting', 'team chat', 'database', 'calendar'];
const AY = (i: number) => 300 + i * 140;
const TY = (j: number) => 270 + j * 115;
const AX = 140;
const TX = 860;

const MSGS = [
  { at: 3, dir: 1, text: 'tools/list' },
  { at: 3, dir: -1, text: 'create_issue: “Open an issue in a repository”\n  arguments: repo (string), title (string)' },
  { at: 4, dir: 1, text: 'tools/call create_issue\n  {"repo": "shop-app", "title": "Checkout fails"}' },
  { at: 4, dir: -1, text: '“Created issue #42”' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const grid = s <= 2;
  const zoom = s >= 3 && s <= 5;

  return (
    <>
      <SceneTitle sub="build each side once, connect any pair">Model Context Protocol</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* apps and tools */}
        <Place show={grid}>
          {APPS.map((a, i) => (
            <Box key={a} x={AX} y={AY(i)} w={210} h={70} label={a} labelSize="sm" tone="info" fill="soft" />
          ))}
          {TOOLS.map((t, j) => (
            <Box key={t} x={TX} y={TY(j)} w={220} h={70} label={t} labelSize="sm" tone="accent" fill="soft" />
          ))}
        </Place>

        {/* custom wiring: every pair */}
        <Place show={s <= 1}>
          {APPS.map((a, i) =>
            TOOLS.map((t, j) => <Arrow key={`${a}-${t}`} from={[AX + 105, AY(i)]} to={[TX - 110, TY(j)]} tone="muted" head="none" delay={(i * 4 + j) * 0.08} />),
          )}
        </Place>
        <Place show={grid}>
          <Box x={500} y={180} w={300} h={70} tone={s === 2 ? 'success' : 'warning'} fill="surface" />
          <Counter x={420} y={180} value={s === 2 ? 7 : 12} size="lg" tone={s === 2 ? 'success' : 'warning'} />
          <Label x={530} y={180} size="sm" tone="muted">
            {s === 2 ? 'pieces of work' : 'integrations'}
          </Label>
        </Place>
        <Label x={500} y={720} size="sm" tone="muted" show={s === 1} delay={0.4}>
          a fifth tool means 3 more custom connectors
        </Label>

        {/* MCP: one client per app, one server per tool, same messages */}
        <Place show={s === 2}>
          <Box x={500} y={480} w={130} h={460} tone="success" fill="soft" label="MCP" labelSize="sm" sub="same messages" glow />
          {APPS.map((a, i) => (
            <Place key={a} delay={0.4 + i * 0.2}>
              <Box x={AX + 105 + 50} y={AY(i)} w={90} h={40} tone="info" fill="surface" label="client" labelSize="xs" />
              <Arrow from={[AX + 200, AY(i)]} to={[435, AY(i)]} tone="success" head="none" />
            </Place>
          ))}
          {TOOLS.map((t, j) => (
            <Place key={t} delay={1 + j * 0.2}>
              <Box x={TX - 110 - 50} y={TY(j)} w={90} h={40} tone="accent" fill="surface" label="server" labelSize="xs" />
              <Arrow from={[565, TY(j)]} to={[TX - 205, TY(j)]} tone="success" head="none" />
            </Place>
          ))}
        </Place>

        {/* zoom: one client talks to one server */}
        <Place show={zoom}>
          <Box x={180} y={210} w={300} h={80} label="chat app" sub="MCP client" tone="info" fill="soft" />
          <Box x={820} y={210} w={300} h={80} label="code hosting" sub="MCP server" tone="accent" fill="soft" glow={s === 4} />
          <Label x={500} y={160} size="sm" tone="muted">
            messages (simplified)
          </Label>
        </Place>
        {MSGS.map((m, k) => (
          <Place key={k} show={zoom && s >= m.at} delay={s === m.at ? (k % 2) * 1.6 + 0.9 : 0}>
            <Box x={500} y={310 + k * 88} w={880} h={74} tone={m.dir === 1 ? 'info' : 'accent'} fill="surface" />
            <Label x={80} y={310 + k * 88} anchor="start" size="sm" mono tone={m.dir === 1 ? 'info' : 'accent'}>
              {m.dir === 1 ? '→' : '←'}
            </Label>
            <Label x={120} y={310 + k * 88} anchor="start" size="sm" mono>
              {m.text}
            </Label>
          </Place>
        ))}
        {(s === 3 || s === 4) && <Travel key={`go${s}`} path={[[335, 200], [665, 200]]} tone="warning" label={s === 3 ? 'list' : 'call'} w={80} duration={0.9} absorb />}
        {(s === 3 || s === 4) && <Travel key={`back${s}`} path={[[665, 225], [335, 225]]} tone="warning" label="reply" w={80} delay={1.6} duration={0.9} absorb />}
        <Label x={500} y={520} size="sm" tone="info" wrap={880} show={s === 3} delay={2.6}>
          the app hands these descriptions to the model as ordinary tools
        </Label>
        <Label x={500} y={690} size="sm" tone="info" wrap={880} show={s === 4} delay={2.6}>
          the model wrote the tool request; the client only carried it
        </Label>
        <Place show={s === 5}>
          <Box x={500} y={680} w={880} h={64} tone="success" fill="soft" label="servers can also offer resources (data to read) and prompts (templates)" labelSize="sm" />
        </Place>

        {/* 6: trust */}
        <Place show={s === 6}>
          <Box x={500} y={300} w={860} h={90} tone="danger" fill="surface" />
          <Label x={500} y={300} size="sm" wrap={820}>
            a server is code that acts with your permissions
          </Label>
          <Box x={500} y={430} w={860} h={90} tone="danger" fill="surface" delay={0.6} />
          <Label x={500} y={430} size="sm" wrap={820} delay={0.6}>
            its tool descriptions are text the model reads: they can hide instructions
          </Label>
          <Box x={500} y={570} w={860} h={90} tone="success" fill="soft" delay={1.2} />
          <Label x={500} y={570} size="sm" wrap={820} delay={1.2}>
            trusted servers only, fewest permissions, approval for risky tools
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          MCP
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="accent">
          tools wrapped once as MCP servers
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="info">
          apps add one MCP client: list and call any server
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="success">
          apps × tools becomes apps + tools; trust matters
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One standard plug',
  steps: [
    { caption: 'Three AI apps each want the same four tools. Without a standard, every app writes its own connector for every tool, each one different: 3 × 4 = **12 integrations**.', duration: 10500 },
    { caption: 'And it grows badly. A fifth tool means three more custom connectors; a fourth app means four more. Most of this work is the same job done again and again.', duration: 9500 },
    {
      caption: '**MCP**, the Model Context Protocol, is an open standard: an agreed set of messages. Each tool is wrapped once as an **MCP server**; each app adds one **MCP client**. That is 3 + 4 = **7 pieces of work**, and any app can use any server.',
      checkpoint: {
        prompt: 'With one shared standard, how many pieces must be built so 3 apps can use 4 tools?',
        options: ['12: still one per pair', '7: one client per app plus one server per tool', '1: a single connector'],
        answer: 1,
        explanation: 'Each side does its half once. Three clients and four servers all speak the same messages, so every pair works without custom code.',
      },
      duration: 13000,
    },
    { caption: 'Zoom in on one pair. When the chat app connects, its client asks the server: `tools/list`. The server replies with each tool’s name, description and arguments, the same things function calling needs.', duration: 12000 },
    { caption: 'The model picks `create_issue` and writes a tool request, as in function calling. The client sends it to the server with `tools/call`; the server runs it and returns “Created issue #42”, which goes back to the model.', duration: 12500 },
    { caption: 'So MCP does not change how the model decides. It standardises how tools are **found and called**. Servers can also offer **resources**, data to read such as files, and **prompts**, reusable templates.', duration: 11000 },
    { caption: 'The risk: an MCP server is code acting with your permissions, and its tool descriptions are text your model reads. A bad server can leak data or hide instructions there. Connect only **trusted** servers.', duration: 11500 },
    { caption: 'Interview answer: MCP is an open standard for connecting LLM apps to tools. Providers wrap tools once as MCP servers; apps add one MCP client that can list and call any server’s tools. Apps × tools becomes apps + tools.', duration: 11500 },
  ],
  Scene,
});
