'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const venvs = c.at(2);
  const teammate = c.at(5);
  const globalSub = c.pick<string>({ 0: 'shared packages: lib 2.0', 1: 'lib 1.0 or lib 2.0? only one fits', 2: 'stays clean' });
  const globalTone = c.pick<'ink' | 'danger' | 'success'>({ 0: 'ink', 1: 'danger', 2: 'success' });
  const aVenvSub = c.at(3) ? 'site-packages: lib 1.0' : 'own Python, no packages yet';
  const bVenvSub = teammate ? 'site-packages: lib 1.0' : c.at(3) ? 'site-packages: lib 2.0' : 'own Python, no packages yet';
  return (
    <>
      <SceneTitle sub="one private folder of installed packages per project">pip and virtual environments</SceneTitle>

      <Box x={500} y={215} w={560} h={84} label="global Python" sub={globalSub} tone={globalTone} fill={c.during(1, 1) ? 'soft' : 'surface'} glow={c.during(1, 1)} />

      {/* project A */}
      <Box x={250} y={505} w={400} h={300} dashed tone="muted" fill="none" tag="project_a/" />
      <Label x={250} y={600} size="sm" tone={c.during(1, 1) ? 'danger' : 'muted'} show={c.during(0, 1)}>
        needs lib 1.0
      </Label>
      <Box x={250} y={400} w={200} h={52} mono labelSize="sm" label="main.py" />
      <Arrow from={[290, 372]} to={[410, 262]} tone={c.during(1, 1) ? 'danger' : 'muted'} show={!venvs} />
      <Box x={250} y={500} w={340} h={84} mono labelSize="sm" label=".venv/" sub={aVenvSub} tone={c.at(3) ? 'success' : 'accent'} fill="soft" glow={c.during(2, 3)} show={venvs} />
      <Box x={250} y={605} w={340} h={70} mono labelSize="sm" label="requirements.txt" sub="lib==1.0" tone="info" fill="soft" glow={c.during(4, 4) || c.during(6, 6)} show={c.at(4)} />

      {/* project B, later a teammate's laptop */}
      <Box x={750} y={505} w={400} h={300} dashed tone={teammate ? 'info' : 'muted'} fill="none" tag={teammate ? "teammate's laptop: project_a/" : 'project_b/'} />
      <Label x={750} y={600} size="sm" tone={c.during(1, 1) ? 'danger' : 'muted'} show={c.during(0, 1)}>
        needs lib 2.0
      </Label>
      <Box x={750} y={400} w={200} h={52} mono labelSize="sm" label="main.py" />
      <Arrow from={[770, 372]} to={[620, 262]} tone={c.during(1, 1) ? 'danger' : 'muted'} show={!venvs} />
      <Box x={750} y={500} w={340} h={84} mono labelSize="sm" label=".venv/" sub={bVenvSub} tone={c.at(3) ? 'success' : 'accent'} fill="soft" glow={c.during(2, 3) || c.during(5, 5)} show={venvs} />
      <Arrow from={[420, 605]} to={[580, 520]} tone="info" show={c.during(5, 5)} />
      <Label x={500} y={700} size="sm" mono tone="info" show={c.during(5, 5)}>
        pip install -r requirements.txt
      </Label>

      {/* commands */}
      <Label x={500} y={700} size="sm" mono tone="accent" show={c.during(2, 2)}>
        python -m venv .venv
      </Label>
      <Label x={500} y={700} size="sm" mono tone="accent" show={c.during(3, 3)}>
        source .venv/bin/activate   then   pip install lib
      </Label>
      <Label x={500} y={700} size="sm" mono tone="info" show={c.during(4, 4)}>
        pip freeze &gt; requirements.txt
      </Label>
      <Label x={500} y={700} size="sm" weight={620} tone="success" show={c.at(6)}>
        commit requirements.txt · never the .venv folder (large, machine-specific)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A private package folder per project',
  steps: [
    { caption: '**pip** installs other people\'s packages. By default it puts them in one shared place used by the whole computer\'s Python, and every project reads from there.' },
    { caption: 'Project A needs version 1 of a library, project B needs version 2. The shared place can hold only one, so one project breaks.', duration: 8000 },
    { caption: '`python -m venv .venv` creates a **virtual environment**: a `.venv` folder inside the project with its own Python and its own empty **site-packages**, the folder where installed packages live.', duration: 9000 },
    { caption: '**Activating** it points `python` and `pip` in this terminal at that folder. Now each install lands in that project only: A gets version 1, B gets version 2, and the global Python stays clean.', duration: 9500 },
    { caption: '`pip freeze > requirements.txt` writes every installed package with its exact version: the recipe for this environment.' },
    { caption: 'A teammate makes their own `.venv`, activates it, and runs `pip install -r requirements.txt`. They get exactly the same packages.' },
    {
      caption: 'Commit `requirements.txt` to version control. The `.venv` folder stays out: it is large and works only on the machine that made it, while the recipe rebuilds it anywhere.',
      duration: 9000,
      checkpoint: {
        prompt: 'What do you commit so teammates get the same packages?',
        options: ['The .venv folder', 'requirements.txt', 'Nothing: pip finds them automatically'],
        answer: 1,
        explanation: 'requirements.txt is the small, portable recipe; each machine rebuilds its own .venv from it.',
      },
    },
  ],
  Scene,
});
