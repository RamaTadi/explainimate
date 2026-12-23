import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-layers-versions',
  title: 'Lambda versions, aliases and layers',
  assumes: 'AWS Lambda basics',
  chapters: [{ slug: 'move-the-pointer', title: 'Move the pointer, not the code', load: () => import('./chapters/01-move-the-pointer') }],
});
