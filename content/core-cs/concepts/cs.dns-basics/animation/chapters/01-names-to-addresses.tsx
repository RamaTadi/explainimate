'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser and web server ink · DNS resolver info · questions/answers in flight warning
 *   A records accent · CNAME aliases success · MX (mail) muted
 * All names and addresses are documentation examples (illustrative).
 */

const ROWS = [
  ['example.com', 'A', '203.0.113.10'],
  ['example.com', 'AAAA', '2001:db8::10'],
  ['www.example.com', 'CNAME', 'example.com'],
  ['example.com', 'MX', 'mail.example.com'],
  ['mail.example.com', 'A', '203.0.113.25'],
];
const CHAIN_Y = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 1;
  const table = s >= 2 && s <= 4;
  const hl = c.pick<Record<number, Tone>>({ 0: {}, 3: { 2: 'success', 0: 'accent' }, 4: { 3: 'muted', 4: 'accent' } });

  return (
    <>
      <SceneTitle sub="the internet's phone book">What DNS does</SceneTitle>

      {/* steps 0-1: a lookup */}
      <NetNode kind="client" x={150} y={330} size={100} label="browser" sub="wants example.com" show={flow} />
      <NetNode kind="server" x={500} y={330} size={100} label="DNS resolver" sub="looks names up" tone="info" show={flow} glow={s === 1} />
      <NetNode kind="server" x={850} y={330} size={100} label="web server" sub="203.0.113.10" show={flow} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.5}>
        People remember names. Packets need IP addresses. Something must translate.
      </Label>
      {s === 1 && <Travel key="q" path={[[205, 310], [445, 310]]} label="example.com?" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      {s === 1 && <Travel key="a" path={[[445, 350], [205, 350]]} label="A 203.0.113.10" size="xs" tone="warning" absorb delay={1.8} duration={1.2} />}
      <Arrow from={[150, 480]} to={[850, 480]} tone="accent" show={s === 1} delay={3.2} />
      <Label x={500} y={525} size="sm" tone="accent" show={s === 1} delay={3.4}>
        now connect to 203.0.113.10
      </Label>

      {/* steps 2-4: the records */}
      <Table
        x={90}
        y={160}
        columns={['name', 'type', 'value']}
        colW={[320, 160, 340]}
        rowH={54}
        rows={s >= 4 ? ROWS : ROWS.slice(0, 4)}
        highlightRows={hl}
        show={table}
        stagger={0.12}
      />

      {/* step 3: following a CNAME */}
      <Box x={170} y={CHAIN_Y} w={250} h={70} label="www.example.com" mono labelSize="sm" tone="ink" fill="surface" show={s === 3} />
      <Box x={500} y={CHAIN_Y} w={230} h={70} label="example.com" mono labelSize="sm" tone="success" fill="soft" show={s === 3} delay={0.8} />
      <Box x={830} y={CHAIN_Y} w={230} h={70} label="203.0.113.10" mono labelSize="sm" tone="accent" fill="soft" show={s === 3} delay={1.8} glow />
      <Arrow from={[297, CHAIN_Y]} to={[383, CHAIN_Y]} tone="success" show={s === 3} delay={0.6} />
      <Arrow from={[617, CHAIN_Y]} to={[713, CHAIN_Y]} tone="accent" show={s === 3} delay={1.6} />

      <Label x={340} y={CHAIN_Y - 55} size="xs" tone="success" show={s === 3} delay={0.6}>CNAME</Label>
      <Label x={665} y={CHAIN_Y - 55} size="xs" tone="accent" show={s === 3 || s === 4} delay={1.6}>A</Label>
      <Label x={335} y={CHAIN_Y - 55} size="xs" tone="muted" show={s === 4} delay={0.6}>MX</Label>

      {/* step 4: mail */}
      <Box x={170} y={CHAIN_Y} w={250} h={70} label="bob@example.com" mono labelSize="sm" tone="ink" fill="surface" show={s === 4} />
      <Box x={500} y={CHAIN_Y} w={250} h={70} label="mail.example.com" mono labelSize="sm" tone="muted" fill="soft" show={s === 4} delay={0.8} />
      <Box x={830} y={CHAIN_Y} w={230} h={70} label="203.0.113.25" mono labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={1.8} />
      <Arrow from={[297, CHAIN_Y]} to={[373, CHAIN_Y]} tone="muted" show={s === 4} delay={0.6} />
      <Arrow from={[627, CHAIN_Y]} to={[713, CHAIN_Y]} tone="accent" show={s === 4} delay={1.6} />

      {/* step 5: protocol and port */}
      <NetNode kind="client" x={200} y={330} size={100} label="your device" show={s === 5} />
      <NetNode kind="server" x={800} y={330} size={100} label="DNS resolver" sub="port 53" tone="info" show={s === 5} />
      {s === 5 && <Travel key="uq" path={[[255, 310], [745, 310]]} label="one UDP packet: question" size="xs" tone="warning" absorb delay={0.3} duration={1.4} />}
      {s === 5 && <Travel key="ua" path={[[745, 350], [255, 350]]} label="one UDP packet: answer" size="xs" tone="warning" absorb delay={2} duration={1.4} />}
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 5} delay={3.5}>
        UDP port 53: no connection setup; no answer? just ask again.
      </Label>
      <Label x={500} y={560} size="sm" tone="faint" wrap={820} show={s === 5} delay={3.9}>
        Answer too big for one packet: TCP port 53.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        DNS maps names to records: A gives an IPv4 address, AAAA an IPv6 one, CNAME an alias, MX the mail server. Usually over UDP port 53.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Names to addresses',
  steps: [
    { caption: 'You type `example.com`. But packets travel to IP addresses, not names. Something has to translate: that is **DNS**, the Domain Name System, the internet\'s phone book.', duration: 10000 },
    { caption: 'The browser asks a **DNS resolver**, a server that looks names up for you, usually run by your network provider. It answers `203.0.113.10`, and only then does the browser connect to the web server.', duration: 12000 },
    { caption: 'DNS answers are **records**: rows of name, type and value. **A** maps a name to an IPv4 address. **AAAA** maps it to an IPv6 address. **CNAME** says "this name is an alias". **MX** names the mail server.', duration: 13000 },
    {
      caption: 'Look up `www.example.com`: the answer is a **CNAME** pointing to `example.com`. So the resolver keeps going and looks up the A record of `example.com`, giving `203.0.113.10`.',
      duration: 12000,
      checkpoint: {
        prompt: 'Looking up www.example.com returns a CNAME record pointing to example.com. What happens next?',
        options: ['The browser connects to "example.com" as if it were an address', 'The resolver looks up the A record of example.com', 'The lookup fails'],
        answer: 1,
        explanation: 'A CNAME is an alias, not an address. The resolver follows it and looks up the target name\'s A record to get an IP address.',
      },
    },
    { caption: 'Email to `bob@example.com`: the sending mail server asks for the domain\'s **MX** record, gets `mail.example.com`, then looks up that server\'s A record to find where to deliver.', duration: 11000 },
    { caption: 'A lookup is one small question and one small answer, so DNS normally uses **UDP on port 53**: no setup, and if no reply comes, just ask again. Answers too big for one packet use TCP port 53.', duration: 12000 },
    { caption: 'The interview answer: DNS turns names into records. A gives an IPv4 address, AAAA an IPv6 address, CNAME an alias to another name, and MX the mail server. Clients ask a resolver, usually over UDP port 53.', duration: 11500 },
  ],
  Scene,
});
