import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.multi-agent',
  title: 'Multi-agent systems',
  assumes: 'the agent loop',
  chapters: [{ slug: 'manager-and-specialists', title: 'A manager and its specialists', load: () => import('./chapters/01-manager-and-specialists') }],
});
