# fetchd: a small HTTP client with retry policies

## Run
    python3 .                  # fetch a few sample paths
    python3 -m pytest -q

## Provided: `retry.Policy`

Policies are IMMUTABLE and COMPOSABLE. Every method returns a NEW policy.

    from retry import Policy

    p = Policy.fixed(0.5)                  # wait 0.5s between attempts
    p = Policy.exponential(base=2)         # 1s, 2s, 4s, 8s ...
    p = p.jitter()                         # randomise each wait by +/- 50%
    p = p.cap(30)                          # never wait longer than 30s
    p = p.attempts(5)                      # give up after 5 tries total

    p.run(fn)          # calls fn(), retrying per the policy. re-raises the last error.
    p.delays()         # the sequence of waits this policy would produce, for inspection

Predicates:

    p = p.retry_if(lambda err: ...)        # only retry when the predicate is True
                                           # default: retry on ANY exception

Notes:
  * Chaining order does not matter except that `cap` applies to whatever came before it.
  * `run` does not swallow exceptions. If every attempt fails, the last one is raised.
  * A policy with no `.attempts()` defaults to 3.

## Running by hand (any OS)

Python 3.9 or newer. The only dependency is `pytest`. `run.sh` wraps the commands below.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q          # tests  (./run.sh test)
.venv/bin/python .              # run it (./run.sh demo)
```

Windows (PowerShell):

```
py -3 -m venv .venv                    # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python .
```

Reset to the original state. This discards every edit to the `.py` files in this folder:

```
# macOS / Linux  (same as ./run.sh reset)
rm -f ./*.py && cp -R .seed/. .
# Windows (PowerShell)
Remove-Item -Force *.py; Copy-Item -Force .seed\* .
```
