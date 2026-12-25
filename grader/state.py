import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STAGES_DIR = ROOT / 'grader' / 'stages'
# Overridable so the grader can be pointed at another solution / state (used to test the grader itself).
SOLUTION_DIR = Path(os.environ.get('GRAD_SOLUTION', ROOT / 'solution')).resolve()
STATE_FILE = Path(os.environ.get('GRAD_STATE', ROOT / '.grad' / 'state.json')).resolve()


def stages():
    """[(number, directory)] for every stage, in order.

    Test directories are sNN_slug, valid Python names, so IDEs (PyCharm) can run a single test.
    """
    out = []
    for d in sorted(STAGES_DIR.iterdir()):
        m = re.fullmatch(r's(\d\d)_\w+', d.name)
        if d.is_dir() and m:
            out.append((int(m[1]), d))
    return out


def instructions(path):
    """The stage's instructions, kept at the repo root (stages/NN-slug.md) so they're easy to find."""
    return next((ROOT / 'stages').glob(f'{path.name[1:3]}-*.md'))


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


def load():
    """Progress: {"stage": current}. One past the last stage means every stage has passed."""
    try:
        data = json.loads(STATE_FILE.read_text())
    except (OSError, ValueError):
        data = {}
    data.setdefault('stage', 1)
    return data


def current():
    return load()['stage']


def save(data):
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(data, indent=2) + '\n')


MANIFEST = ROOT / 'stages' / 'index.json'


def write_manifest():
    """stages/index.json lists the stages for the web page, which can't list a directory itself."""
    manifest = [{'num': n, 'slug': instructions(path).stem, 'title': stage_title(path)} for n, path in stages()]
    text = json.dumps(manifest, indent=2, ensure_ascii=False) + '\n'
    if not MANIFEST.exists() or MANIFEST.read_text() != text:
        MANIFEST.write_text(text)
