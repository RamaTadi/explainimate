'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   subject (the channel) accent · observers info · a new observer success
 *   notifications in flight warning · a forgotten observer danger
 */

const CODE = `class Channel:
    def __init__(self):
        self.subscribers = []
    def subscribe(self, fn):
        self.subscribers.append(fn)
    def publish(self, video):
        for fn in self.subscribers:
            fn(video)

def email(v): print("email:", v)
def phone(v): print("phone:", v)

ch = Channel()
ch.subscribe(email)
ch.subscribe(phone)
ch.publish("Git basics")`;

const SUBJECT: Point = [650, 230];
const OBS: { id: string; y: number; from: number; tone: 'info' | 'success' }[] = [
  { id: 'email', y: 200, from: 0, tone: 'info' },
  { id: 'phone', y: 320, from: 0, tone: 'info' },
  { id: 'sms', y: 440, from: 3, tone: 'success' },
];
const OX = 935;

const LIST: Record<number, string[]> = { 0: [], 1: ['email', 'phone'], 3: ['email', 'phone', 'sms'], 5: ['email', 'sms'] };
const OUT: Record<number, string[]> = {
  0: [],
  2: ['email: Git basics', 'phone: Git basics'],
  3: [],
  4: ['email: Trees', 'phone: Trees', 'sms: Trees'],
  5: ['email: Graphs', 'sms: Graphs'],
  6: [],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = c.pick(LIST);
  const out = c.pick(OUT);
  const sending = s === 2 || s === 4 || s === 5;
  const subscribing = c.pick<string[]>({ 0: [], 1: ['email', 'phone'], 2: [], 3: ['sms'], 4: [] });

  return (
    <>
      <SceneTitle sub="one change, every subscriber told">Observer</SceneTitle>

      <CodeBlock x={30} y={140} w={490} lineH={32} size="xs" code={CODE} highlight={c.pick<number[]>({ 0: [1], 1: [4, 5, 14, 15], 2: [6, 7, 8, 16], 3: [4, 5], 4: [7, 8], 5: [], 6: [] })} />

      <Box x={SUBJECT[0]} y={SUBJECT[1]} w={200} h={90} label="Channel" sub="subject" tone="accent" fill="soft" glow={sending} />
      <Label x={545} y={335} size="xs" tone="faint" anchor="start" mono>
        {list.length ? 'subscribers list' : 'subscribers list: empty'}
      </Label>
      {list.map((id, i) => (
        <Box key={id} x={591 + i * 98} y={385} w={92} h={50} label={id} labelSize="xs" mono tone={id === 'sms' && s === 3 ? 'success' : 'ink'} fill="surface" glow={id === 'sms' && s === 3} glowTone="success" />
      ))}

      {OBS.map((o) => {
        const gone = s >= 5 && o.id === 'phone';
        return <Box key={o.id} show={s >= o.from} x={OX} y={o.y} w={120} h={76} label={o.id} sub={gone ? 'removed' : 'observer'} tone={gone ? 'muted' : o.tone} fill="soft" opacity={gone ? 0.45 : 1} delay={s === 3 && o.id === 'sms' ? 0.2 : 0} />;
      })}

      {subscribing.map((id, i) => {
        const o = OBS.find((x) => x.id === id)!;
        return <Travel key={`sub-${id}-${s}`} path={[[OX - 61, o.y], [850, o.y], [850, SUBJECT[1] - 20], [SUBJECT[0] + 101, SUBJECT[1] - 20]]} label="subscribe" size="xs" tone={o.tone} absorb duration={1} delay={i * 0.5} />;
      })}

      {sending &&
        list.map((id, i) => {
          const o = OBS.find((x) => x.id === id)!;
          return <Travel key={`n-${id}-${s}`} path={[[SUBJECT[0] + 101, SUBJECT[1] + 20], [850, SUBJECT[1] + 20], [850, o.y], [OX - 61, o.y]]} label="video" size="xs" tone="warning" absorb duration={1} delay={0.3 + i * 0.4} />;
        })}

      <Box show={out.length > 0} x={770} y={610} w={420} h={130} tone="ink" fill="surface" tag="printed output" />
      {out.map((line, i) => (
        <Label key={`${s}-${line}`} x={590} y={570 + i * 38} size="xs" mono anchor="start" delay={1.2 + i * 0.4}>
          {line}
        </Label>
      ))}

      <Label show={s === 5} x={770} y={720} size="xs" tone="danger" wrap={420}>
        forget to unsubscribe: still notified, still kept in memory
      </Label>
      <Label show={s === 6} x={770} y={600} size="sm" tone="muted" wrap={420}>
        the subject knows only &quot;a list of functions to call&quot;, never who they are
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Notify every subscriber',
  steps: [
    { caption: 'A video channel publishes videos, and several other parts of the program want to react: send an email, push a phone alert. The **observer pattern** lets them react without the channel knowing who they are.', duration: 12000 },
    { caption: 'Each interested part **subscribes**: it hands the channel a function to call. The channel, called the **subject**, just appends it to its `subscribers` list. The subscribers are the **observers**.', duration: 11500 },
    { caption: '`publish("Git basics")` changes the subject. It loops over the list and calls every function with the new video. Both observers run, in the order they subscribed.', duration: 11000 },
    { caption: 'A new observer, `sms`, subscribes later. The `Channel` class did not change at all: the list simply grows. That loose link is the point of the pattern.', duration: 10500 },
    {
      caption: 'The next `publish` reaches **all three** observers. Every subscriber is told, and the subject never had to name any of them.',
      duration: 10000,
      checkpoint: {
        prompt: 'email and phone subscribed first, then sms. The channel publishes a new video. Who is told?',
        options: ['Only email and phone', 'Only sms, the newest', 'All three'],
        answer: 2,
        explanation: 'publish loops over the whole subscribers list, and sms was appended to it, so all three functions are called.',
      },
    },
    { caption: '`phone` **unsubscribes**: it is removed from the list and gets nothing more. Forgetting to do this is a classic bug: the subject still holds a reference, so a dead observer keeps being called and is never freed from memory.', duration: 13000 },
    { caption: 'Interview answer: the observer pattern is a one-to-many link. The subject keeps a list of observers and notifies each one when it changes; observers subscribe and unsubscribe themselves. Button click handlers and event listeners work this way.', duration: 13000 },
  ],
  Scene,
});
