import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.reduce-hallucination',
  title: 'Reducing hallucination and grounding',
  assumes: 'what hallucination is and why it happens',
  chapters: [{ slug: 'give-it-sources', title: 'Give it sources and a way out', load: () => import('./chapters/01-give-it-sources') }],
});
