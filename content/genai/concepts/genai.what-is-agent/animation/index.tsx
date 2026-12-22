import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.what-is-agent',
  title: 'What is an LLM agent',
  assumes: 'what a large language model is',
  chapters: [{ slug: 'chatbot-vs-agent', title: 'A chatbot answers, an agent acts', load: () => import('./chapters/01-chatbot-vs-agent') }],
});
