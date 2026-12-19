import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.embedding-dimensions',
  title: 'Embedding dimensions and model choice',
  assumes: 'Text embedding models',
  chapters: [{ slug: 'room-versus-cost', title: 'More room for meaning, more cost', load: () => import('./chapters/01-room-versus-cost') }],
});
