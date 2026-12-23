import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ai-managed-services',
  title: 'Managed AI APIs (Rekognition, Comprehend, Textract, Polly...)',
  assumes: 'Python 3 with boto3, the AWS SDK for Python',
  chapters: [{ slug: 'image-in-labels-out', title: 'Image in, labels out', load: () => import('./chapters/01-image-in-labels-out') }],
});
