import os
import shutil
import subprocess
import sys

from . import state

USAGE = """usage: ./grad <command>

  status          show the current stage
  show [N]        print the instructions for the current stage (or stage N)
  test            run the tests for stages 1..current
  test N          run the tests for stage N only
  test --all      run the tests for every stage
  next            if stages 1..current pass, advance to the next stage
  install-hook    run `./grad test` after every git commit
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
    all_stages = dict(state.stages())
    for n in nums:
        if not run_stage(n, all_stages[n]):
            return False
    return True


def cmd_status():
    cur = state.current()
    all_stages = state.stages()
    for n, path in all_stages:
        mark = 'done' if n < cur else ('>>  ' if n == cur else '    ')
        print(f'{DIM if n > cur else ""}{mark}  {state.stage_title(path)}{RESET}')
    print(f'\nCurrent: stage {cur:02d} of {len(all_stages)}  —  watch {state.stage_watch(dict(all_stages)[cur])}')
    path = state.instructions(dict(all_stages)[cur])
    print(f'Instructions: {path.relative_to(state.ROOT)}  (or ./grad show)')


def cmd_show(args):
    n = int(args[0]) if args else state.current()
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
    if ok and not args:
        if cur < all_nums[-1]:
            print(f'\nStage {cur:02d} passed. Run ./grad next to move on.')
        else:
            print('\nAll stages passed. You built micrograd.')
    return 0 if ok else 1


def cmd_next():
    cur = state.current()
    last = state.stages()[-1][0]
    if not run_stages([n for n, _ in state.stages() if n <= cur]):
        print(f'\nStage {cur:02d} is not passing yet; staying here.')
        return 1
    if cur == last:
        print('\nAll stages passed. You built micrograd.')
        return 0
    state.save(cur + 1)
    print(f'\n{"=" * 70}\n')
    cmd_show([])
    return 0


def cmd_install_hook():
    root = state.ROOT
    if not (root / '.git').is_dir():
        subprocess.run(['git', 'init'], cwd=root, check=True)
    dest = root / '.git' / 'hooks' / 'post-commit'
    shutil.copy(root / 'hooks' / 'post-commit', dest)
    dest.chmod(0o755)
    print(f'Installed {dest.relative_to(root)}: every commit now runs ./grad test.')
    return 0


def main(argv):
    if not argv or argv[0] in ('help', '-h', '--help'):
        print(USAGE)
        return 0
    cmd, args = argv[0], argv[1:]
    if cmd == 'status':
        return cmd_status() or 0
    if cmd == 'show':
        return cmd_show(args) or 0
    if cmd == 'test':
        return cmd_test(args)
    if cmd == 'next':
        return cmd_next()
    if cmd == 'install-hook':
        return cmd_install_hook()
    print(f'unknown command: {cmd}\n\n{USAGE}')
    return 2
