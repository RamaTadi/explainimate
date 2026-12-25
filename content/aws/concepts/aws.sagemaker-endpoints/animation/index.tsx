import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sagemaker-endpoints',
  title: 'Real-time, batch and async inference',
  assumes: 'A model trained with SageMaker and saved in S3',
  chapters: [{ slug: 'same-model-four-ways', title: 'Same model, four ways to serve', load: () => import('./chapters/01-same-model-four-ways') }],
});
