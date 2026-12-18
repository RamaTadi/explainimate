import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.pipeline-failures',
  title: 'Why pipelines fail (late data, bad data, partial writes)',
  assumes: 'A simple batch pipeline written in Python',
  chapters: [{ slug: 'injected-faults', title: 'One pipeline, three faults', load: () => import('./chapters/01-injected-faults') }],
});
