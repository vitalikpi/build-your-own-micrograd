# build-your-own-micrograd: build micrograd, one stage at a time

A CodeCrafters-style path through Andrej Karpathy's
[micrograd lecture](https://www.youtube.com/watch?v=VMj-3S1tku0) and
[repo](https://github.com/karpathy/micrograd). For each stage:
watch a segment → implement the piece → `./grad test` → `./grad submit` → on a pass, you're on the next stage.

## Start here

**1. One-time setup** (in this folder):

```sh
python3 -m venv .venv
source .venv/bin/activate         # run this in every new terminal
pip install -r requirements.txt   # just pytest
```

**2. Read your first task:**

```sh
./grad show
```

That prints stage 01's instructions: which part of the video to watch (0:00–14:12) and what
to write. The same instructions are in `stages/01-derivative.md`; every stage has its file in
`stages/`.

**3. Do the work.** Watch the segment, then write the code in the file the instructions name.
For stage 01 that's `solution/micrograd/numeric.py`.

**4. Check it:**

```sh
./grad test
```

Fix and rerun until you see `PASS`. A pass moves you to the next stage automatically and
tells you which segment to watch and which file has the instructions.

**5. Submit it:**

```sh
./grad submit
```

Like `codecrafters submit`: it runs the tests, commits everything and pushes, so your progress
page and commit history stay current. Go back to step 3 and repeat until stage 13. If you lose
track, `./grad status` shows where you are. Otherwise git is yours: commit, branch and
rebase however you like.

## In PyCharm (recommended)

1. **File → Open** this folder. When PyCharm offers to create a virtual environment from
   `requirements.txt`, accept it. That's the whole setup.
2. Pick **grad test** (also **grad submit**, **grad status**, **grad show**) in the run menu at the top right and
   press ▶. It's the same as `./grad test` in a terminal.
3. **To debug:** put a breakpoint in your code (`solution/micrograd/engine.py`), then run
   **grad test** with the bug icon instead of ▶. Or open a stage's tests
   (`grader/stages/s07_backward/test_stage.py`) and click the green arrow next to any test →
   **Debug**. Tests don't time out while you're paused.

## Your progress page

The repo includes a web page (`index.html`) that starts with a short intro and the setup
steps (stage 00), then shows your current stage like a course site: the video segment
embedded (it stops at the end of the segment), the task, the tests, hints you can open when
stuck, and which stages you've finished.

When you pass stage 13, your page's front door becomes a **certificate**: your GitHub name and
avatar, the completion date, links to your code and your own commit history, and buttons to add
it to LinkedIn. Its link is `https://<you>.github.io/<repo>/#/certificate`.

**Locally:** `./grad site` opens it in your browser, straight from your files.

**On GitHub Pages** (free for public repos):
1. Push this repo to GitHub.
2. Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Open `https://<you>.github.io/<repo>/`.

After that the loop is: `./grad test` passes → `./grad submit` (your progress is in
`.grad/state.json`, just `{"stage": N}`, and goes with the push) → click **Next** on the page, and it re-checks your
progress and opens the next stage.

The page reads your progress from three places at once and uses the furthest one: GitHub's
API (updates within seconds of a push), raw.githubusercontent.com (can lag a few minutes),
and the Pages copy (updates once Pages redeploys, about a minute). So it's current right
after a push, even before Pages finishes deploying. The `.nojekyll` file makes Pages serve
`.grad/`, which it would otherwise skip.

## Commands

| | |
|---|---|
| `./grad status` | where you are |
| `./grad show [N]` | stage instructions (current, or stage N) |
| `./grad test` | run stages 1..current (earlier stages must keep passing); a pass unlocks the next stage |
| `./grad test N` | run one stage |
| `./grad submit` | run the tests, then commit everything and push |
| `./grad site` | open your progress page locally |

## Where your code goes

```
solution/micrograd/numeric.py          stages 01-02
solution/micrograd/engine.py           stages 03, 05-09, 12   (class Value)
solution/micrograd/nn.py               stages 10, 12          (Neuron, Layer, MLP, Module)
solution/micrograd/train.py            stages 11, 13
solution/answers/manual_backprop.py    stage 04 (by hand)
solution/answers/neuron.py             stage 05 (by hand)
```

## How grading works

- Tests import your code directly and use the same API as Karpathy (`Value`, `.data`, `.grad`,
  `._prev`, `._op`, `._backward`, `.backward()`, `MLP(nin, nouts)`, `.parameters()`).
- Most checks are differential: the grader builds the same expression graph (the video's
  example plus seeded random graphs) with your `Value` and with Karpathy's reference code in
  `grader/reference/`, then compares `.data` and `.grad` of every node with a 1e-6 relative
  tolerance. On a failure it prints the graph and a finite-difference estimate of the
  gradient.
- Stages 04/05 check hand-computed answers without revealing them. Stage 13 checks only
  held-out accuracy, so any training approach that works passes.
- The reference implementation is in the repo. Reading it is spoiling yourself; that's up to you.

## Stages

| # | Watch | Build |
|---|---|---|
| 01 | 0:00–14:12 | numerical derivative, one input |
| 02 | 14:12–19:09 | partial derivatives, several inputs |
| 03 | 19:09–32:10 | `Value`: `+`, `*`, graph bookkeeping |
| 04 | 32:10–52:52 | backprop by hand + one optimization step |
| 05 | 52:52–1:09:02 | `tanh` forward; a neuron by hand |
| 06 | 1:09:02–1:17:32 | `_backward` per op |
| 07 | 1:17:32–1:22:28 | `backward()` with topological sort |
| 08 | 1:22:28–1:27:05 | gradient accumulation (node used twice) |
| 09 | 1:27:05–1:43:55 | constants, `exp`, `**`, `/`, `-` |
| 10 | 1:43:55–1:51:04, 1:57:56–2:01:12 | Neuron / Layer / MLP / parameters |
| 11 | 1:51:04–1:57:56, 2:01:12–2:14:03 | loss + training loop |
| 12 | 2:14:03–2:21:10 | `relu`, `Module`, the repo's `nn.py` |
| 13 | 2:21:10–2:25:20 + demo.ipynb | train a moons classifier to ≥ 95% held-out accuracy |

Timestamps follow the video's chapter list.
