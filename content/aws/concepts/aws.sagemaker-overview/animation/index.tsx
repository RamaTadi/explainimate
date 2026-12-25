import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sagemaker-overview',
  title: 'SageMaker overview and the ML lifecycle on AWS',
  assumes: 'S3 buckets and objects; no machine-learning background needed',
  chapters: [{ slug: 'four-stations', title: 'Four stations, one platform', load: () => import('./chapters/01-four-stations') }],
});
