import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.validation-set',
  title: "Training, validation and test sets",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'three-bins', title: "Three bins, three jobs", load: () => import('./chapters/01-three-bins') }],
});
