import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ml-lifecycle-aws',
  title: 'The ML lifecycle on AWS',
  assumes: 'What SageMaker is: notebooks, training jobs, registry, endpoints',
  chapters: [{ slug: 'a-loop-not-a-line', title: 'A loop, not a line', load: () => import('./chapters/01-a-loop-not-a-line') }],
});
