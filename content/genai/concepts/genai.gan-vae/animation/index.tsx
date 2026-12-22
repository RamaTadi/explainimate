import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.gan-vae',
  title: 'GANs, VAEs and diffusion compared',
  assumes: 'GANs, autoencoders and diffusion models at a basic level',
  chapters: [{ slug: 'three-generators', title: 'Three ways to make an image', load: () => import('./chapters/01-three-generators') }],
});
