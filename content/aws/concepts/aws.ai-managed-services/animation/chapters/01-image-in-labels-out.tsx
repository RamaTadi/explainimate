'use client';
import { Arrow, Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your app muted · managed AI service accent · request in flight warning
 *   results success · training-your-own path / limits danger · custom model info
 * Confidence values are illustrative.
 */

const CODE = `import boto3

rek = boto3.client("rekognition")
resp = rek.detect_labels(
    Image={"S3Object": {"Bucket": "photos",
                        "Name": "dog.jpg"}},
    MaxLabels=3,
)
for label in resp["Labels"]:
    print(label["Name"], round(label["Confidence"]))`;

const LABELS: [string, number][] = [
  ['Dog', 99],
  ['Beach', 96],
  ['Pet', 95],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const call = s >= 2 && s <= 3;

  return (
    <>
      <SceneTitle sub="a pre-trained model behind one API call">Managed AI services</SceneTitle>

      {/* step 0: the long road of training your own */}
      {['collect photos', 'label them', 'train on GPUs', 'host and scale'].map((t, i) => (
        <Box key={t} x={170 + i * 220} y={330} w={200} h={80} label={t} labelSize="sm" tone="danger" show={s === 0} delay={i * 0.25} />
      ))}
      <Label x={500} y={460} size="sm" tone="danger" wrap={820} show={s === 0} delay={1.6}>
        weeks of work and ML expertise, just to tag photos with &quot;dog&quot;
      </Label>

      {/* step 1: the code */}
      <CodeBlock x={60} y={170} w={880} code={CODE} highlight={[3, 4]} show={s === 1} />

      {/* steps 2-3: the call */}
      <NetNode kind="server" x={140} y={360} size={96} label="your app" tone="muted" show={call} />
      <NetNode kind="cloud" x={520} y={360} size={120} label="Rekognition" sub="pre-trained, run by AWS" tone="accent" glow={s === 2} show={call} />
      <Arrow from={[195, 340]} to={[450, 340]} tone="faint" show={call} />
      {s === 2 && <Travel key="img" path={[[195, 340], [450, 340]]} label="dog.jpg" size="xs" tone="warning" absorb delay={0.3} duration={1.1} />}
      {s === 2 && <Travel key="res" path={[[590, 360], [700, 360]]} label="labels" size="xs" tone="success" absorb delay={2} duration={0.8} />}
      {LABELS.map(([n, v], i) => (
        <Meter key={n} x={720} y={290 + i * 80} w={220} h={18} value={v / 100} tone="success" label={n} valueLabel={`${v}%`} show={call} delay={s === 2 ? 2.8 + i * 0.2 : 0} />
      ))}
      <Label x={830} y={530} size="xs" tone="muted" show={call}>
        confidence (illustrative)
      </Label>
      <Box x={520} y={600} w={760} h={70} label="your code picks the cut-off, e.g. keep labels above 90%" labelSize="sm" tone="success" show={s === 3} delay={0.3} />

      {/* step 4: the family */}
      <Table
        x={60}
        y={180}
        columns={['service', 'send it', 'get back']}
        colW={[230, 300, 350]}
        rowH={62}
        rows={[
          ['Rekognition', 'image or video', 'labels, faces, text'],
          ['Textract', 'scanned document', 'text, forms, tables'],
          ['Comprehend', 'text', 'sentiment, entities'],
          ['Transcribe', 'audio', 'text'],
          ['Polly', 'text', 'speech'],
          ['Translate', 'text', 'another language'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 4}
      />

      {/* steps 5-6: when not to use it */}
      <Box x={500} y={250} w={760} h={80} label="detect one specific crack on OUR circuit boards" tone="info" show={s === 5 || s === 6} />
      <Box x={260} y={420} w={380} h={90} label="generic labels" sub="&quot;circuit board&quot;, &quot;electronics&quot;" tone="danger" show={s === 6} />
      <Box x={740} y={420} w={380} h={90} label="custom model" sub="trained on your labelled images" tone="info" glow={s === 6} glowTone="info" show={s === 6} delay={0.5} />
      <Label x={260} y={500} size="sm" tone="danger" show={s === 6} delay={0.3}>
        does not know your defect
      </Label>
      <Label x={740} y={500} size="sm" tone="info" show={s === 6} delay={0.8}>
        custom-labels feature or SageMaker
      </Label>

      <Table
        x={60}
        y={190}
        columns={['managed AI API', 'train your own']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['ship in a day', 'weeks of data and training'],
          ['no ML expertise or GPUs', 'needs both'],
          ['knows common things', 'knows your specific things'],
          ['pay per request', 'pay for training and hosting'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Managed AI services are pre-trained models behind an API: Rekognition for images, Textract for documents, Comprehend for text. Use them for common tasks; train a custom model when the problem is specific to your data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Image in, labels out',
  steps: [
    { caption: 'You want to tag uploaded photos: "dog", "beach". Building your own model means collecting and labelling photos, training on GPUs, testing, then hosting it. Weeks of specialist work.', duration: 11000 },
    { caption: 'Or call **Rekognition**, AWS\'s image-analysis service. With boto3, the AWS SDK for Python, it is one call: `detect_labels`, pointing at an image in S3.', duration: 10000 },
    { caption: 'The image goes to a model AWS has **already trained** and runs for you. Labels come back in moments. No training data, no GPUs, no servers.', duration: 10000 },
    { caption: 'Each label has a **confidence** score from 0 to 100. The model is never certain; your code decides which cut-off to trust for your feature.', duration: 9500 },
    { caption: 'There is a family of these services, each one a pre-trained skill: images, documents, text sentiment, speech to text, text to speech, translation. Send the input, get the result.', duration: 11000 },
    {
      caption: 'Now a different job: a factory needs to spot one specific crack on its own circuit boards.',
      duration: 7500,
      checkpoint: {
        prompt: 'Will Rekognition\'s standard labels do this job?',
        options: ['Yes, it recognises everything', 'No, it only knows common things, not your specific defect'],
        answer: 1,
        explanation: 'Pre-trained models know common objects. A defect unique to your product needs a model trained on your own labelled examples.',
      },
    },
    { caption: 'Standard labels say "circuit board" but know nothing about your crack. You need a **custom model** trained on your own labelled images: a custom-labels feature, or SageMaker for full control.', duration: 11500 },
    { caption: 'The trade-off: managed APIs give speed and simplicity, priced per request. You give up control and accuracy on unusual cases, and the per-request cost adds up at very high volume.', duration: 10500 },
    { caption: 'The interview answer: pre-trained models behind an API for common tasks; a custom model when the problem is specific to your data.', duration: 8500 },
  ],
  Scene,
});
