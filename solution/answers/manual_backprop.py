# Stage 04 — backprop by hand. See stages/04-manual-backprop.md
# dL/d<node> for every node:
grads = {
    'L': None,
    'd': None,
    'f': None,
    'e': None,
    'c': None,
    'a': None,
    'b': None,
}

# L after nudging every leaf by 0.01 * its grad and redoing the forward pass:
L_after_step = None
