import functools
import http.server
import os
import re
import shutil
import subprocess
import sys
import webbrowser

from . import state

USAGE = """usage: ./grad <command>

  status          show the current stage
  show [N]        print the instructions for the current stage (or stage N)
  test            run the tests for stages 1..current; if they pass, unlock the next stage
  test N          run the tests for stage N only
  test --all      run the tests for every stage
  site            open your progress page locally (the same page GitHub Pages serves)
  install-hook    run `./grad test` on every git commit and commit your progress with it
"""

GREEN, RED, DIM, RESET = '\033[32m', '\033[31m', '\033[2m', '\033[0m'
if not sys.stdout.isatty():
    GREEN = RED = DIM = RESET = ''


def run_stage(num, path):
    """Run one stage's tests; print a one-line result, or the pytest output on failure."""
    env = dict(os.environ, GRAD_SOLUTION=str(state.SOLUTION_DIR), PYTHONDONTWRITEBYTECODE='1')
    cmd = [sys.executable, '-m', 'pytest', str(path),
           '-q', '--tb=short', '--no-header', '-p', 'no:cacheprovider',
           '--import-mode=importlib', '--rootdir', str(state.STAGES_DIR)]
    proc = subprocess.run(cmd, env=env, cwd=state.STAGES_DIR, capture_output=True, text=True)
    title = state.stage_title(path)
    if proc.returncode == 0:
        print(f'{GREEN}PASS{RESET}  {title}')
        return True
    print(f'{RED}FAIL{RESET}  {title}\n')
    print(proc.stdout.rstrip())
    if proc.stderr.strip():
        print(proc.stderr.rstrip())
    return False


def run_stages(nums):
    """Runs stages in order and stops at the first failure. Returns whether all passed."""
    all_stages = dict(state.stages())
    return all(run_stage(n, all_stages[n]) for n in nums)


def page_url():
    """The learner's GitHub Pages address, derived from the origin remote, if it's on GitHub."""
    proc = subprocess.run(['git', 'remote', 'get-url', 'origin'], cwd=state.ROOT, capture_output=True, text=True)
    m = re.search(r'github\.com[:/]([^/]+)/(.+?)(?:\.git)?$', proc.stdout.strip())
    if not m:
        return None
    owner, repo = m[1], m[2]
    if repo.lower() == f'{owner.lower()}.github.io':
        return f'https://{owner}.github.io/'
    return f'https://{owner}.github.io/{repo}/'


def cmd_status():
    cur = state.current()
    all_stages = state.stages()
    for n, path in all_stages:
        mark = 'done' if n < cur else ('>>  ' if n == cur else '    ')
        print(f'{DIM if n > cur else ""}{mark}  {state.stage_title(path)}{RESET}')
    if cur > all_stages[-1][0]:
        print('\nAll stages passed. You built micrograd.')
        return
    print(f'\nCurrent: stage {cur:02d} of {len(all_stages)}  —  watch {state.stage_watch(dict(all_stages)[cur])}')
    path = state.instructions(dict(all_stages)[cur])
    print(f'Instructions: {path.relative_to(state.ROOT)}  (or ./grad show)')


def cmd_show(args):
    n = int(args[0]) if args else min(state.current(), state.stages()[-1][0])
    print(state.instructions(dict(state.stages())[n]).read_text())


def cmd_test(args):
    all_nums = [n for n, _ in state.stages()]
    cur = state.current()
    if args == ['--all']:
        nums = all_nums
    elif args:
        nums = [int(args[0])]
    else:
        nums = [n for n in all_nums if n <= cur]
    ok = run_stages(nums)
    if args:
        return 0 if ok else 1

    # a plain `./grad test` records progress for the web page: passing the current stage
    # unlocks the next one (one past the last stage means everything has passed)
    if ok and cur <= all_nums[-1]:
        state.save({'stage': cur + 1})

    if ok and cur < all_nums[-1]:
        path = dict(state.stages())[cur + 1]
        print(f'\n{GREEN}Stage {cur:02d} passed.{RESET} Next up: {state.stage_title(path)}')
        print(f'Watch:        {state.stage_watch(path)}')
        print(f'Instructions: {state.instructions(path).relative_to(state.ROOT)}  (or ./grad show)')
    elif ok:
        print('\nAll stages passed. You built micrograd.')
    if ok:
        url = page_url()
        print(f'Your page:    {url}  (after you commit and push)' if url else 'Your page:    ./grad site')
    return 0 if ok else 1


def cmd_site():
    """Serve the repo locally and open the progress page (reads .grad/state.json directly)."""
    handler = functools.partial(QuietHandler, directory=str(state.ROOT))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as httpd:
        url = f'http://127.0.0.1:{httpd.server_address[1]}/'
        print(f'Serving your progress page at {url}  (Ctrl+C to stop)', flush=True)
        webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print()
    return 0


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def cmd_install_hook():
    root = state.ROOT
    if not (root / '.git').is_dir():
        subprocess.run(['git', 'init'], cwd=root, check=True)
    hooks = root / '.git' / 'hooks'
    # earlier versions installed a post-commit hook; it would run the tests a second time
    old = hooks / 'post-commit'
    if old.exists() and './grad install-hook' in old.read_text():
        old.unlink()
    dest = hooks / 'pre-commit'
    shutil.copy(root / 'hooks' / 'pre-commit', dest)
    dest.chmod(0o755)
    print(f'Installed {dest.relative_to(root)}: every commit now runs ./grad test '
          'and includes your progress (.grad/state.json).')
    return 0


def main(argv):
    if not argv or argv[0] in ('help', '-h', '--help'):
        print(USAGE)
        return 0
    cmd, args = argv[0], argv[1:]
    state.write_manifest()
    if cmd == 'status':
        return cmd_status() or 0
    if cmd == 'show':
        return cmd_show(args) or 0
    if cmd == 'test':
        return cmd_test(args)
    if cmd == 'site':
        return cmd_site()
    if cmd == 'install-hook':
        return cmd_install_hook()
    print(f'unknown command: {cmd}\n\n{USAGE}')
    return 2
