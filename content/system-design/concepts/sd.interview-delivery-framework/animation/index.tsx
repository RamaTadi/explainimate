import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.interview-delivery-framework',
  title: 'Framework for a design interview',
  assumes: 'A 45-minute system design interview',
  chapters: [{ slug: 'fill-the-whiteboard', title: 'Fill the whiteboard', load: () => import('./chapters/01-fill-the-whiteboard') }],
});
