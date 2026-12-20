# Stage 03 — backprop by hand. See ./grad show 3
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
