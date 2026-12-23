import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.shared-responsibility',
  title: 'Shared responsibility model',
  assumes: 'IaaS vs managed services: how much of the stack the provider runs',
  chapters: [{ slug: 'the-moving-line', title: 'The moving line', load: () => import('./chapters/01-the-moving-line') }],
});
