import os
import signal
import sys
from pathlib import Path

import pytest

GRADER = Path(__file__).resolve().parent.parent
SOLUTION = Path(os.environ.get('GRAD_SOLUTION', GRADER.parent / 'solution')).resolve()

# The user's code (`micrograd`, `answers`), the reference (`_ref_micrograd`) and `helpers`.
sys.path[:0] = [str(SOLUTION), str(GRADER / 'reference'), str(GRADER)]

DEFAULT_TIMEOUT = 10


def pytest_configure(config):
    config.addinivalue_line('markers', 'timeout(seconds): per-test time limit')


def debugger_attached():
    """A debugger is active: pdb/breakpoint() use sys.settrace, PyCharm on 3.12+ uses sys.monitoring."""
    if sys.gettrace() is not None:
        return True
    mon = getattr(sys, 'monitoring', None)
    return bool(mon and mon.get_tool(mon.DEBUGGER_ID))


@pytest.fixture(autouse=True)
def _timeout(request):
    marker = request.node.get_closest_marker('timeout')
    secs = marker.args[0] if marker else DEFAULT_TIMEOUT

    def on_alarm(signum, frame):
        if debugger_attached():  # you may be paused at a breakpoint: no time limit
            return
        pytest.fail(f'timed out after {secs}s (infinite loop or recursion?)', pytrace=False)

    old = signal.signal(signal.SIGALRM, on_alarm)
    signal.alarm(secs)
    yield
    signal.alarm(0)
    signal.signal(signal.SIGALRM, old)
