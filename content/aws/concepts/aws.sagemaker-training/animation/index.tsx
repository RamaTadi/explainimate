import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sagemaker-training',
  title: 'SageMaker training jobs',
  assumes: 'Python 3 with the SageMaker Python SDK',
  chapters: [{ slug: 'a-one-off-rental', title: 'A one-off rental', load: () => import('./chapters/01-a-one-off-rental') }],
});
