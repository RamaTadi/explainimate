import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.bedrock',
  title: 'Bedrock and foundation models (overview)',
  assumes: 'Python 3 with boto3; managed AI APIs such as Rekognition',
  chapters: [{ slug: 'one-api-many-models', title: 'One API, many models', load: () => import('./chapters/01-one-api-many-models') }],
});
