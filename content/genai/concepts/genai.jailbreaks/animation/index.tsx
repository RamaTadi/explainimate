import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.jailbreaks',
  title: 'Jailbreaks',
  assumes: 'alignment: how a model learns to refuse harmful requests',
  chapters: [{ slug: 'role-play-slips-through', title: 'A reworded request slips past', load: () => import('./chapters/01-role-play-slips-through') }],
});
