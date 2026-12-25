import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.subword-bpe',
  title: 'Subword tokenization, BPE and vocabulary',
  assumes: 'what tokens and token ids are',
  chapters: [{ slug: 'merging-pairs', title: 'Merging the most frequent pair', load: () => import('./chapters/01-merging-pairs') }],
});
