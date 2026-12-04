**pip** is Python's tool for installing other people's packages. A **virtual environment** (venv) gives each project its own private folder of installed packages, so projects never step on each other.

Why care: every real project uses them, and "what is a virtual environment, and why?" and "what is `requirements.txt`?" are standard first questions.

**The problem.** By default `pip install` puts packages in one shared place used by the whole computer's Python. Say project A needs version 1 of a library and project B needs version 2. Only one can be installed there at a time, so one of the projects breaks. The shared install also fills up with packages nobody remembers adding.

**The fix: one environment per project.**

```bash
cd project_a
python -m venv .venv            # create the environment
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install requests            # goes into .venv only
```

`python -m venv .venv` creates a folder named `.venv` inside the project. It holds its own Python launcher and its own, initially empty, **site-packages** folder (where installed packages live). **Activating** it points `python` and `pip` in this terminal at that folder; the prompt shows `(.venv)` as a reminder. Now every install lands in this project only. Project B has its own `.venv` with its own versions, and the global Python stays clean. `deactivate` switches back.

**Recording what you installed.**

```bash
pip freeze > requirements.txt
# requirements.txt
# requests==2.31.0
# ...
```

`pip freeze` lists every installed package with its exact version. Saved as `requirements.txt`, it is the recipe for the environment. A teammate, a server or you on a new laptop rebuild the same set with:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

**What to share.** Commit `requirements.txt` to version control, not the `.venv` folder: the folder is large and only works on the machine that made it. Anyone can recreate it from the recipe in a minute.

> "A virtual environment is a per-project folder with its own Python and installed packages, so projects with different versions don't clash and the global install stays clean. `pip freeze > requirements.txt` records exact versions, and `pip install -r requirements.txt` recreates them anywhere."
