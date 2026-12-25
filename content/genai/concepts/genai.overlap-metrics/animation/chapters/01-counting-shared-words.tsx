'use client';
import { Arrow, Box, Counter, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the human reference info · the generated output ink · a shared word success
 *   the score accent · a misleading score danger · ROUGE vs BLEU muted cards
 * The sentences are illustrative; matches and scores are computed below (ROUGE-1).
 */

const REF = ['the', 'cat', 'sat', 'on', 'the', 'mat'];
const OUTS: Record<string, string[]> = {
  close: ['the', 'cat', 'sat', 'on', 'a', 'mat'],
  para: ['a', 'kitten', 'was', 'sitting', 'on', 'the', 'rug'],
  swap: ['the', 'mat', 'sat', 'on', 'the', 'cat'],
};

/** For each output word, the index of the reference word it matches (each reference word used once), or -1. */
function matchWords(out: readonly string[]): number[] {
  const used = new Set<number>();
  return out.map((w) => {
    const j = REF.findIndex((r, k) => r === w && !used.has(k));
    if (j >= 0) used.add(j);
    return j;
  });
}

const RX = (i: number) => 175 + i * 130;
const OX = (i: number, n: number) => 500 + (i - (n - 1) / 2) * 128;
const REF_Y = 230;
const OUT_Y = 390;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const which = c.pick<string>({ 0: 'close', 3: 'para', 4: 'swap', 5: 'close' });
  const out = OUTS[which]!;
  const m = matchWords(out);
  const shared = m.filter((j) => j >= 0).length;
  const showMatch = s >= 1 && s <= 4;
  const bad = (s === 3 || s === 4) && which !== 'close';
  const scoreTone: Tone = bad ? 'danger' : 'accent';
  const scene = s <= 6;

  return (
    <>
      <SceneTitle sub="score text by counting words shared with a reference">BLEU and ROUGE</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={scene && s !== 6}>
          <Label x={60} y={REF_Y - 52} anchor="start" size="sm" tone="info">
            reference (written by a person)
          </Label>
          {REF.map((w, i) => (
            <Box key={`r${i}`} x={RX(i)} y={REF_Y} w={114} h={56} label={w} labelSize="sm" mono tone="info" fill={showMatch && m.includes(i) ? 'soft' : 'surface'} />
          ))}
          <Label x={60} y={OUT_Y + 52} anchor="start" size="sm" tone="muted">
            model output
          </Label>
          {out.map((w, i) => (
            <Box key={`${which}-${i}`} x={OX(i, out.length)} y={OUT_Y} w={114} h={56} label={w} labelSize="sm" mono tone={showMatch && m[i]! >= 0 ? 'success' : 'ink'} fill={showMatch && m[i]! >= 0 ? 'soft' : 'surface'} delay={i * 0.08} />
          ))}
          {showMatch &&
            out.map((w, i) =>
              m[i]! >= 0 ? <Arrow key={`${which}-a${i}`} from={[OX(i, out.length), OUT_Y - 30]} to={[RX(m[i]!), REF_Y + 30]} tone="success" head="none" width="hair" delay={0.5 + i * 0.15} /> : null,
            )}

          <Place show={showMatch && s !== 2}>
            <Label x={60} y={540} anchor="start" size="sm" tone="muted">
              {`ROUGE-1 = shared ÷ reference words = ${shared} / ${REF.length} =`}
            </Label>
            <Counter key={which} x={820} y={540} value={shared / REF.length} format={(v) => v.toFixed(2)} size="lg" tone={scoreTone} delay={1.2} />
            <Label x={500} y={620} size="sm" tone="danger" weight={650} show={s === 3} delay={1.8}>
              same meaning, low score
            </Label>
            <Label x={500} y={620} size="sm" tone="danger" weight={650} wrap={860} show={s === 4} delay={1.8}>
              wrong meaning, perfect score (two-word ROUGE-2: 4 of 5 = 0.80)
            </Label>
          </Place>

          {/* ROUGE vs BLEU */}
          <Place show={s === 2 || s === 5}>
            <Box x={270} y={600} w={420} h={150} tone="info" fill="soft" show={s === 2} />
            <Label x={270} y={555} size="sm" weight={650} tone="info" show={s === 2}>
              ROUGE: covers the reference?
            </Label>
            <Label x={270} y={628} size="sm" wrap={380} show={s === 2}>
              shared ÷ reference words; summaries
            </Label>
            <Box x={730} y={600} w={420} h={150} tone="ink" fill="soft" show={s === 2} delay={0.4} />
            <Label x={730} y={555} size="sm" weight={650} show={s === 2} delay={0.4}>
              BLEU: output in reference?
            </Label>
            <Label x={730} y={628} size="sm" wrap={380} show={s === 2} delay={0.4}>
              1 to 4 word sequences, short-output penalty; translation
            </Label>
            <Label x={500} y={560} size="sm" tone="success" weight={650} wrap={860} show={s === 5}>
              still useful: cheap, fast, repeatable
            </Label>
            <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.4}>
              fixed wording (translation, extraction) and trends
            </Label>
          </Place>
        </Place>

        {/* why they fall short */}
        <Place show={s === 6}>
          <Box x={500} y={270} w={700} h={80} tone="danger" fill="soft" label="surface words, not meaning" labelSize="md" />
          {['paraphrases and synonyms score low', 'swapped words or an added “not” score high', 'needs a reference; chat rarely has one'].map((t, i) => (
            <Label key={t} x={180} y={390 + i * 64} anchor="start" size="sm" delay={0.4 + i * 0.4}>
              {`• ${t}`}
            </Label>
          ))}
          <Label x={500} y={620} size="sm" tone="accent" wrap={860} delay={1.8}>
            for open-ended answers: meaning-based scores, humans, LLM judge
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Overlap metrics count shared words with a reference
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="info">
          ROUGE: how much of the reference is covered
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="ink">
          BLEU: how much of the output matches, 1–4 words
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="danger">
          paraphrase scores low; wrong reorder scores high
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="success">
          cheap and repeatable; fixed-wording tasks only
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Counting shared words',
  steps: [
    { caption: 'A person wrote a **reference** answer: “the cat sat on the mat”. The model produced “the cat sat on a mat”. An **overlap metric** scores the output by counting the words the two share.', duration: 10000 },
    { caption: 'Match each output word to an unused reference word. Five of the six reference words are found, so **ROUGE-1**, the share of reference words covered, is 5 ÷ 6 = 0.83.', duration: 10000 },
    { caption: '**ROUGE** asks “does the output cover the reference?” and is used for summaries. **BLEU** asks the opposite, “does the output appear in the reference?”, over 1 to 4 word sequences, with a penalty for short outputs; it is used for translation.', duration: 12500 },
    {
      caption: 'Now a correct paraphrase: “a kitten was sitting on the rug”. Only “on” and “the” match, so ROUGE-1 is **0.33**, although the meaning is the same.',
      checkpoint: {
        prompt: 'The output “a kitten was sitting on the rug” means the same as the reference. Will its ROUGE-1 score be high or low?',
        options: ['High, the meaning matches', 'Low, few of the same words'],
        answer: 1,
        explanation: 'ROUGE counts identical words. “kitten”, “sitting” and “rug” do not match “cat”, “sat” and “mat”, so only 2 of 6 are found.',
      },
      duration: 10500,
    },
    { caption: 'The reverse failure: “the mat sat on the cat” uses exactly the reference’s words, so ROUGE-1 is a perfect **1.00**. Even two-word sequences still match 4 of 5. The meaning is wrong.', duration: 11000 },
    { caption: 'They still earn a place: they are cheap, fast and give the same number every time. Use them where the wording is fairly fixed, or to watch a trend across versions.', duration: 9500 },
    { caption: 'The core weakness: they compare **surface words, not meaning**. Paraphrases lose, reorderings and negations win, and they need a reference that open-ended chat rarely has.', duration: 10500 },
    { caption: 'Interview answer: ROUGE and BLEU count words and short sequences shared with a reference, ROUGE for coverage of the reference, BLEU for how much of the output matches. They ignore meaning, so paraphrases score low and wrong reorderings score high.', duration: 12000 },
  ],
  Scene,
});
