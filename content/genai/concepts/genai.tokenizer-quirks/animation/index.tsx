import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.tokenizer-quirks',
  title: 'Why tokenization explains odd LLM failures',
  assumes: 'tokens, token ids and subword tokenization',
  chapters: [{ slug: 'the-model-sees-ids', title: 'The model sees ids, not letters', load: () => import('./chapters/01-the-model-sees-ids') }],
});
