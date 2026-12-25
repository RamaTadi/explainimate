import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.adaptive-bitrate-streaming',
  title: "Video streaming and adaptive bitrate",
  assumes: "a video platform with web and phone players",
  chapters: [{ slug: 'switch-quality', title: 'Switch quality per segment', load: () => import('./chapters/01-switch-quality') }],
});
