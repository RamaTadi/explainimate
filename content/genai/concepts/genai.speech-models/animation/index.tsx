import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.speech-models',
  title: 'Speech-to-text and text-to-speech',
  assumes: 'multimodal models and LLM streaming; Python 3 for the code',
  chapters: [{ slug: 'the-voice-loop', title: 'The voice loop', load: () => import('./chapters/01-the-voice-loop') }],
});
