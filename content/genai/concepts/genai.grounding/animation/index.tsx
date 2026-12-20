import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.grounding',
  title: 'Grounding and citing sources',
  assumes: 'what hallucination is; Python 3 for the code',
  chapters: [{ slug: 'claim-to-source', title: 'Every claim linked to a source', load: () => import('./chapters/01-claim-to-source') }],
});
