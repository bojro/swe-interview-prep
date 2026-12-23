"""Composable retry policies. Provided for you."""
import time, random, copy


class Policy:
    def __init__(self, delay_fn, max_attempts=3, predicate=None, _cap=None, _jitter=False):
        self._delay_fn = delay_fn
        self._max_attempts = max_attempts
        self._predicate = predicate or (lambda err: True)
        self._cap = _cap
        self._jitter = _jitter

    # --- constructors -------------------------------------------------
    @classmethod
    def fixed(cls, seconds):
        return cls(lambda n: seconds)

    @classmethod
    def exponential(cls, base=2, start=1.0):
        return cls(lambda n: start * (base ** n))

    # --- combinators (each returns a NEW policy) -----------------------
    def _with(self, **kw):
        new = copy.copy(self)
        for k, v in kw.items():
            setattr(new, k, v)
        return new

    def attempts(self, n):
        return self._with(_max_attempts=n)

    def cap(self, seconds):
        return self._with(_cap=seconds)

    def jitter(self):
        return self._with(_jitter=True)

    def retry_if(self, predicate):
        return self._with(_predicate=predicate)

    # --- execution ----------------------------------------------------
    def _delay(self, n):
        d = self._delay_fn(n)
        if self._cap is not None:
            d = min(d, self._cap)
        if self._jitter:
            d *= 0.5 + random.random()
        return d

    def delays(self):
        return [round(self._delay(n), 3) for n in range(self._max_attempts - 1)]

    def run(self, fn):
        last = None
        for n in range(self._max_attempts):
            try:
                return fn()
            except Exception as err:            # noqa: BLE001
                last = err
                if not self._predicate(err):
                    raise
                if n < self._max_attempts - 1:
                    time.sleep(self._delay(n))
        raise last
