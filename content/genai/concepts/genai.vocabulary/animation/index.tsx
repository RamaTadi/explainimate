import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.vocabulary',
  title: 'Vocabulary and out-of-vocabulary text',
  assumes: 'tokens, token ids and how BPE merges pieces',
  chapters: [{ slug: 'nothing-is-unknown', title: 'Nothing is out of vocabulary', load: () => import('./chapters/01-nothing-is-unknown') }],
});
