import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STAGES_DIR = ROOT / 'grader' / 'stages'
# Overridable so the grader can be pointed at another solution / state (used to test the grader itself).
SOLUTION_DIR = Path(os.environ.get('GRAD_SOLUTION', ROOT / 'solution')).resolve()
STATE_FILE = Path(os.environ.get('GRAD_STATE', ROOT / '.grad' / 'state.json')).resolve()


def stages():
    """[(number, directory)] for every stage, in order."""
    out = []
    for d in sorted(STAGES_DIR.iterdir()):
        if d.is_dir() and d.name[:2].isdigit():
            out.append((int(d.name[:2]), d))
    return out


def instructions(path):
    """The stage's instructions, kept at the repo root (stages/NN-slug.md) so they're easy to find."""
    return ROOT / 'stages' / f'{path.name}.md'


def stage_title(path):
    for line in instructions(path).read_text().splitlines():
        if line.startswith('# '):
            return line[2:].strip()
    return path.name


def stage_watch(path):
    for line in instructions(path).read_text().splitlines():
        if line.startswith('**Watch:**'):
            return line[len('**Watch:**'):].strip()
    return ''


def current():
    try:
        return json.loads(STATE_FILE.read_text())['stage']
    except (OSError, ValueError, KeyError):
        return 1


def save(stage):
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps({'stage': stage}) + '\n')
