import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.privacy-pii-copyright',
  title: 'Privacy, PII, copyright and licensing',
  assumes: 'calling a hosted LLM; Python 3 for the code',
  chapters: [{ slug: 'redact-before-you-send', title: 'Redact before you send', load: () => import('./chapters/01-redact-before-you-send') }],
});
