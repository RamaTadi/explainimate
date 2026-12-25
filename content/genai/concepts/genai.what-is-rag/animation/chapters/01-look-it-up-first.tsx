'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question accent · the LLM ink · stored documents info
 *   retrieved passages in flight warning · a wrong guess danger · a grounded answer success
 * The company, policy and numbers are made up for the example.
 */

const DOCS = [
  { id: 'd1', t: 'Leave: new staff get 18 days', hit: true },
  { id: 'd2', t: 'IT: laptops on day one', hit: false },
  { id: 'd3', t: 'Leave: unused days roll over', hit: true },
  { id: 'd4', t: 'Travel: book via the portal', hit: false },
];
const DX = 780;
const docY = (i: number) => 230 + i * 88;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const alone = c.during(0, 1);
  const rag = c.during(2, 5);
  const updated = c.at(5);
  const docText = (i: number) => (i === 0 && updated ? 'Leave: new staff get 20 days' : DOCS[i]!.t);

  return (
    <>
      <SceneTitle sub="retrieve, augment, generate">What is RAG</SceneTitle>

      {/* the question */}
      <Box x={alone ? 500 : 220} y={alone ? 210 : 220} w={alone ? 640 : 340} h={alone ? 70 : 120} tone="accent" fill="soft" tag="question" show={c.during(0, 5)} />
      <Label x={alone ? 500 : 220} y={alone ? 210 : 220} size="sm" wrap={alone ? 600 : 300} show={c.during(0, 5)}>How many vacation days do new employees get?</Label>

      {/* the LLM on its own */}
      {s === 0 && <Travel key="q0" path={[[500, 246], [500, 350]]} tone="accent" label="?" w={44} duration={0.8} delay={0.4} absorb />}
      <Box x={500} y={400} w={240} h={90} label="LLM" sub="training data only" labelSize="sm" tone="ink" show={alone} />
      <Arrow from={[500, 446]} to={[500, 520]} tone="faint" show={s === 1} />
      <Box x={500} y={570} w={460} h={80} label={'"Usually 20 days."'} labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={0.4} />
      <Label x={500} y={660} size="sm" tone="danger" wrap={760} show={s === 1} delay={0.8}>A confident guess: it never saw this company&apos;s handbook</Label>

      {/* the document store */}
      <Label x={DX} y={170} size="sm" weight={650} tone="info" show={c.during(2, 3) || s === 5}>your documents</Label>
      {DOCS.map((d, i) => {
        const lit = d.hit && c.during(2, 3);
        return (
          <Box
            key={d.id}
            x={DX}
            y={docY(i)}
            w={380}
            h={68}
            label={docText(i)}
            labelSize="sm"
            tone={lit || (i === 0 && s === 5) ? 'warning' : 'info'}
            fill="soft"
            glow={lit || (i === 0 && s === 5)}
            glowTone="warning"
            show={c.during(2, 3) || (s === 5 && i === 0)}
            delay={s === 2 ? 0.2 + i * 0.12 : 0}
          />
        );
      })}
      {s === 2 && <Travel key="search" path={[[390, 220], [DX - 190, 230]]} tone="accent" label="search" w={96} duration={1} delay={0.8} absorb />}
      <Label x={220} y={360} size="sm" tone="muted" wrap={340} show={s === 2} delay={1.6}>R: retrieve the passages closest in meaning (compare embeddings)</Label>

      {/* the augmented prompt */}
      <Box x={330} y={540} w={560} h={240} tone="ink" fill="surface" tag="prompt sent to the LLM" show={c.during(3, 4)} />
      <Label x={70} y={450} anchor="start" size="sm" tone="muted" show={c.during(3, 4)}>Answer using only this context:</Label>
      {[0, 2].map((di, k) => (
        <Fragment key={`p-${di}`}>
          {s === 3 && <Travel key={`fly-${di}`} path={[[DX - 190, docY(di)], [560, 500 + k * 50]]} tone="warning" w={60} h={30} duration={1} delay={0.4 + k * 0.4} absorb />}
          <Label x={70} y={500 + k * 50} anchor="start" size="sm" tone="warning" show={c.during(3, 4)} delay={s === 3 ? 1.4 + k * 0.4 : 0}>{`[${k + 1}] ${DOCS[di]!.t}`}</Label>
        </Fragment>
      ))}
      <Label x={70} y={610} anchor="start" size="sm" tone="accent" show={c.during(3, 4)} delay={s === 3 ? 2.2 : 0}>Question: How many vacation days ...?</Label>
      <Label x={330} y={700} size="sm" tone="muted" show={s === 3} delay={2.6}>A: augment the prompt with the passages</Label>

      {/* generate */}
      {s === 4 && <Travel key="gen" path={[[610, 540], [DX - 120, 400]]} tone="ink" label="prompt" w={100} duration={1} delay={0.3} absorb />}
      <Box x={DX} y={400} w={240} h={90} label="LLM" sub="same model" labelSize="sm" tone="ink" show={c.during(4, 5)} />
      <Arrow from={[DX, 446]} to={[DX, 520]} tone="faint" show={c.during(4, 5)} delay={s === 4 ? 1.3 : 0} />
      <Box x={DX} y={570} w={330} h={80} label={updated ? '"20 days [1]"' : '"18 days [1]"'} labelSize="sm" tone="success" fill="soft" glow={c.during(4, 5)} glowTone="success" show={c.during(4, 5)} delay={s === 4 ? 1.5 : 0.9} />
      <Label x={DX} y={660} size="sm" tone="success" show={s === 4} delay={1.9}>G: generate, citing passage [1]</Label>

      {/* fresh knowledge without retraining */}
      <Label x={220} y={420} size="sm" tone="muted" wrap={340} show={s === 5}>Policy changed: edit one document</Label>
      <Label x={220} y={520} size="sm" weight={650} tone="success" wrap={340} show={s === 5} delay={0.8}>The model was not retrained</Label>
      {s === 5 && <Travel key="upd" path={[[DX - 190, docY(0)], [DX, 355]]} tone="warning" w={40} h={30} duration={0.8} delay={0.4} absorb />}

      {/* only what fits */}
      <Box x={500} y={250} w={760} h={64} tone="info" fill="soft" label="the whole handbook: 300 pages" labelSize="sm" show={s === 6} />
      <Box x={330} y={400} w={420} h={110} tone="ink" fill="none" dashed label="context window" sub="limited, every token costs" labelSize="sm" show={s === 6} delay={0.4} />
      <Label x={730} y={400} size="sm" tone="danger" weight={650} show={s === 6} delay={0.8}>handbook: does not fit</Label>
      <Box x={330} y={560} w={420} h={64} tone="warning" fill="soft" label="2 relevant passages" labelSize="sm" show={s === 6} delay={1.2} />
      <Label x={730} y={560} size="sm" tone="success" weight={650} show={s === 6} delay={1.5}>fits, and stays focused</Label>

      {/* code */}
      <CodeBlock
        x={40}
        y={180}
        w={920}
        code={'question = "How many vacation days do new staff get?"\npassages = search(documents, question, k=2)  # retrieve\ncontext = "\\n".join(passages)\nprompt = f"Context:\\n{context}\\n\\nQuestion: {question}"\nanswer = llm(prompt)                          # generate'}
        highlight={[2, 4, 5]}
        show={s === 7}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.5}>search and llm stand for your retriever and your model</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(8)}>RAG: look it up, paste it in, then answer</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Retrieve the relevant passages from your documents, put them in the prompt, and let the model answer from them: private, fresh facts with citations, no retraining.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Look it up first',
  steps: [
    { caption: 'An employee asks the company chatbot: "How many vacation days do new employees get?" The question goes straight to an LLM.', duration: 8500 },
    { caption: 'The LLM only knows its training data. That data stops at a cutoff date and never included this company\u2019s handbook, so it guesses a typical number. A confident wrong guess is a **hallucination**.', duration: 12500 },
    { caption: '**RAG** (retrieval-augmented generation) adds a step first. **Retrieve**: search the company\u2019s documents for the passages closest in meaning to the question, usually by comparing embeddings. Two leave-policy passages match.', duration: 13500 },
    { caption: '**Augment**: paste those passages into the prompt, above the question, with an instruction to answer from them. The prompt now carries the facts.', duration: 11000 },
    { caption: '**Generate**: the same LLM reads the prompt and answers "18 days", pointing to passage [1]. It did not need to know the policy; it only had to read it.', duration: 11500 },
    {
      caption: 'Next month the policy becomes 20 days. Edit one document, and the next question retrieves the new text and answers "20 days". The model itself was never retrained.',
      checkpoint: {
        prompt: 'The policy changes from 18 to 20 days. What has to change for the bot to answer correctly?',
        options: ['Retrain the LLM on the new policy', 'Update the document in the store', 'Raise the temperature'],
        answer: 1,
        explanation: 'The facts live in the documents, not in the model. Update the document and the next retrieval brings the new text.',
      },
      duration: 13000,
    },
    { caption: 'Why fetch only a few passages? The whole handbook would not fit in the **context window**, and every token costs time and money. Two relevant passages fit and keep the model focused.', duration: 12000 },
    { caption: 'The whole idea in a few lines of Python: retrieve, augment, generate. `search` and `llm` stand for your retriever and your model; later lessons open each box.', duration: 10500 },
    { caption: 'Interview answer: RAG retrieves the passages most relevant to a question, puts them in the prompt, and has the model answer from them. It gives private, up-to-date facts with citations, without retraining. It reduces hallucination but a bad retrieval still gives a bad answer.', duration: 14000 },
  ],
  Scene,
});
