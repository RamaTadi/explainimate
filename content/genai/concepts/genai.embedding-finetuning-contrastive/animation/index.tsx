import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.embedding-finetuning-contrastive',
  title: 'Fine-tuning embeddings with contrastive learning',
  assumes: 'Text embedding models and gradient descent',
  chapters: [{ slug: 'pull-and-push', title: 'Pull the right pairs together, push the rest apart', load: () => import('./chapters/01-pull-and-push') }],
});
