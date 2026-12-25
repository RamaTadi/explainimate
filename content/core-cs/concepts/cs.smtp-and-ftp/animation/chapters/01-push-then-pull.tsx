'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   people's apps ink · Alice's provider accent · Bob's provider info · DNS muted
 *   the email in flight warning · encrypted success · readable by anyone danger
 */

const Y = 380;
const ALICE = 100;
const ASRV = 370;
const BSRV = 650;
const BOB = 900;
const DNS: [number, number] = [510, 210];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mail = s <= 6;
  const inBox = s >= 3 && s <= 4;
  const bobOn = s >= 5;

  return (
    <>
      <SceneTitle sub={s === 7 ? 'moving files: plain text vs encrypted' : 'pushed server to server, pulled by the reader'}>{s === 7 ? 'FTP vs SFTP' : s === 8 ? 'Email and file transfer' : 'How an email travels'}</SceneTitle>

      {/* the four actors */}
      <NetNode kind="client" x={ALICE} y={Y} size={80} label="Alice's app" show={mail} />
      <NetNode kind="server" x={ASRV} y={Y} size={80} label="a-mail server" tone="accent" show={mail} />
      <NetNode kind="server" x={BSRV} y={Y} size={80} label="b-mail server" tone="info" show={mail} />
      <NetNode kind="client" x={BOB} y={Y} size={80} label={bobOn ? "Bob's apps" : "Bob (offline)"} tone={bobOn ? 'ink' : 'faint'} show={mail} />
      <NetNode kind="cloud" x={DNS[0]} y={DNS[1]} size={70} label="DNS" tone="muted" show={mail && s >= 2 && s !== 6} />
      <Box x={BSRV} y={Y + 175} w={270} h={70} labelSize="sm" tag="Bob's mailbox" label={inBox || s >= 5 ? '1 new message' : '(empty)'} tone={inBox ? 'warning' : 'info'} fill="soft" glow={s === 3} glowTone="warning" show={mail && s >= 3} />

      <Box x={300} y={Y + 150} w={300} h={70} label="To: bob@b-mail.example" mono labelSize="xs" show={s === 0} delay={0.5} tag="a new email" />

      {/* step 1: app -> own server with SMTP */}
      {s === 1 && <Travel key="m1" path={[[ALICE + 45, Y], [ASRV - 45, Y]]} label="SMTP" tone="warning" absorb delay={0.4} duration={1.4} />}
      <Label x={(ALICE + ASRV) / 2} y={Y - 60} size="xs" tone="muted" show={s === 1} delay={0.2}>
        logs in, hands it over
      </Label>

      {/* step 2: MX lookup */}
      {s === 2 && <Travel key="q" path={[[ASRV + 20, Y - 45], [DNS[0] - 40, DNS[1] + 10]]} label="MX b-mail.example?" size="xs" tone="muted" absorb delay={0.3} duration={1.3} />}
      {s === 2 && <Travel key="a" path={[[DNS[0] + 40, DNS[1] + 10], [ASRV + 60, Y - 45]]} label="mx.b-mail.example" size="xs" tone="info" absorb delay={1.9} duration={1.3} />}

      {/* step 3: server -> server with SMTP */}
      {s === 3 && <Travel key="m2" path={[[ASRV + 45, Y], [BSRV - 45, Y]]} label="SMTP" tone="warning" absorb glow delay={0.4} duration={1.6} />}

      {/* step 4: Bob is offline, the message waits */}
      <Label x={BOB} y={Y + 130} size="sm" tone="faint" wrap={180} show={s === 4} delay={0.3}>
        nothing is pushed here
      </Label>
      <Label x={BSRV} y={Y + 250} size="sm" tone="info" show={s === 4} delay={0.8}>
        it waits on the server
      </Label>

      {/* step 5: IMAP pull */}
      {s === 5 && <Travel key="p1" path={[[BOB - 45, Y - 15], [BSRV + 45, Y - 15]]} label="IMAP: what's new?" size="xs" tone="ink" absorb delay={0.3} duration={1.3} />}
      {s === 5 && <Travel key="p2" path={[[BSRV + 45, Y + 20], [BOB - 45, Y + 20]]} label="email" tone="warning" absorb delay={1.8} duration={1.3} />}
      <Label x={BOB} y={Y + 140} size="xs" tone="ink" wrap={170} show={s === 5} delay={3.2}>
        phone and laptop see the same inbox
      </Label>

      {/* step 6: push vs pull */}
      <Label x={(ALICE + BSRV) / 2} y={Y - 100} size="md" tone="warning" show={s === 6} delay={0.2}>
        SMTP: push →
      </Label>
      <Label x={(BSRV + BOB) / 2} y={Y - 100} size="md" tone="ink" show={s === 6} delay={0.8}>
        ← IMAP: pull
      </Label>

      {/* steps 7: FTP vs SFTP */}
      <Swimlane x={30} y={160} w={940} h={250} title="FTP" sub="two connections, plain text" tone="danger" show={s === 7} />
      <Swimlane x={30} y={430} w={940} h={250} title="SFTP" sub="one SSH connection, encrypted" tone="success" show={s === 7} />
      <NetNode kind="client" x={220} y={300} size={70} label="client" show={s === 7} />
      <NetNode kind="storage" x={820} y={300} size={70} label="file server" show={s === 7} />
      <NetNode kind="client" x={220} y={570} size={70} label="client" show={s === 7} />
      <NetNode kind="storage" x={820} y={570} size={70} label="file server" show={s === 7} />
      {s === 7 && <Travel key="f1" path={[[265, 270], [775, 270]]} label="PASS hunter2" size="xs" tone="danger" absorb delay={0.4} duration={1.6} />}
      {s === 7 && <Travel key="f2" path={[[775, 330], [265, 330]]} label="report.pdf" size="xs" tone="danger" absorb delay={1.2} duration={1.6} />}
      <Label x={600} y={232} size="xs" tone="danger" show={s === 7} delay={0.3}>
        control connection: commands, password
      </Label>
      <Label x={600} y={372} size="xs" tone="danger" show={s === 7} delay={1.1}>
        data connection: the file
      </Label>
      <Box x={520} y={570} w={500} h={34} tone="success" fill="soft" show={s === 7} delay={2.4} />
      {s === 7 && <Travel key="s1" path={[[265, 570], [775, 570]]} label="■■■■■■" size="xs" tone="success" absorb delay={2.8} duration={1.6} />}
      <Label x={520} y={630} size="xs" tone="success" show={s === 7} delay={3.2}>
        everything inside one encrypted tunnel
      </Label>

      {/* step 8: summary */}
      <Table
        x={90}
        y={190}
        columns={['protocol', 'job']}
        colW={[230, 590]}
        rowH={70}
        rows={[
          ['SMTP', 'push mail: app → server → server'],
          ['IMAP', 'pull and sync mail kept on the server'],
          ['FTP', 'move files, plain text, two connections'],
          ['SFTP', 'move files inside one encrypted SSH link'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 8}
        stagger={0.12}
      />
    </>
  );
}

export default defineChapter({
  title: 'Push with SMTP, pull with IMAP',
  steps: [
    { caption: 'Alice writes to `bob@b-mail.example`. Bob\'s laptop is switched off. The email does not go straight to him: it hops between mail servers, over ordinary TCP connections.', duration: 10000 },
    { caption: 'Alice\'s app logs in to her provider\'s server and hands the message over with **SMTP** (Simple Mail Transfer Protocol).', duration: 8500 },
    { caption: 'Her server reads the part after the `@` and asks DNS for the **MX record** (mail exchanger) of `b-mail.example`: which server accepts mail for that domain?', duration: 10500 },
    { caption: 'It pushes the email to Bob\'s mail server, again with SMTP, and the message lands in Bob\'s **mailbox**. If Bob\'s server were down, Alice\'s server would queue it and retry later.', duration: 11500 },
    {
      caption: 'Bob is still offline, so nothing more happens. SMTP only pushes toward the recipient\'s server; the message simply waits in the mailbox there.',
      duration: 9500,
      checkpoint: {
        prompt: 'Bob\'s laptop is off. Where is the email now?',
        options: ['Lost: delivery failed', 'Waiting in Bob\'s mailbox on his mail server', 'Waiting on Alice\'s laptop'],
        answer: 1,
        explanation: 'SMTP delivered it to Bob\'s server, which stores it. Bob\'s apps fetch it whenever they connect.',
      },
    },
    { caption: 'Bob opens his app. It connects to his server and pulls the mailbox with **IMAP** (Internet Message Access Protocol). IMAP keeps mail on the server, so his phone and laptop see the same inbox.', duration: 12000 },
    { caption: 'So email is **push** then **pull**: SMTP pushes toward the recipient\'s server, IMAP lets the reader pull when they like. The older POP3 instead downloads mail to one device.', duration: 10500 },
    { caption: '**FTP** (File Transfer Protocol) moves files with one connection for commands and another for data, all in plain text, password included. **SFTP** (SSH File Transfer Protocol) does it inside one encrypted SSH connection.', duration: 13500 },
    { caption: 'Interview answer: SMTP pushes mail from the client to its server and, via the MX record, to the recipient\'s server; IMAP pulls it. FTP is plain text over two connections; SFTP is encrypted over SSH.', duration: 11500 },
  ],
  Scene,
});
