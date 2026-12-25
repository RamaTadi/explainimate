import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.mixture-of-experts',
  title: 'Mixture of experts',
  assumes: 'a transformer whose blocks have attention and feed-forward layers; Python 3 for the code',
  chapters: [{ slug: 'router-picks-experts', title: 'A router picks a few experts per token', load: () => import('./chapters/01-router-picks-experts') }],
});
