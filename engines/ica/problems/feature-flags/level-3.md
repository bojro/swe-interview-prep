# Level 3: Staged Rollouts

A flag that is off can be rolled out in stages to a growing share of users, paused, and left to finish on its own.

## Timestamps

Every method, old and new, takes a final argument `timestamp`, in whole minutes, that never decreases between calls. Tests at this level always pass it. Make it optional (default `None`: the latest timestamp seen, or 0) so earlier calls still work.

There is no clock. **Every call, even one that fails, first finishes all rollouts due at or before its timestamp, then does its own work.**

## Rollouts

A rollout has **stages**, a list of `[offset, percent]` pairs: after `offset` minutes of running time, `percent` percent of users are included. Both columns strictly increase, offsets start at 0 or later, and the last percentage is 100. No validation is needed.

**Running time** counts only minutes while the rollout is not paused. The percentage in effect is that of the last stage whose offset is at most the running time, or 0 before the first stage.

A user's **bucket** for a flag is the sum of the character codes (`ord`) of all characters in `flag_id` and `user_id`, modulo 100. The user is included when the bucket is **less than** the percentage in effect. For `"dark"`: `"ida"` 20, `"dan"` 25, `"ann"` 35, `"yul"` 64.

When the running time reaches the last stage's offset the rollout **finishes**: the flag's default state becomes on and the rollout is gone.

The decision gains a step between rules and default: if the flag has a rollout (running or paused) that includes the user, the flag is on and `explain` returns `"rollout"`.

## New Operations

### `start_rollout(flag_id, stages, timestamp)`
Start a rollout with running time 0 at `timestamp`. Return `True`. Return `False` and change nothing if the flag does not exist, its default state is on, or it already has a rollout.

### `pause_rollout(flag_id, timestamp)`
Stop the running time. Return `True`, or `False` if the flag does not exist, has no rollout, or is already paused.

### `resume_rollout(flag_id, timestamp)`
Let the running time continue from where it stopped. Return `True`, or `False` if the flag does not exist, has no rollout, or is not paused.

`set_enabled` now also removes the flag's rollout on every successful call, whichever value is set.

## Example

```
f.create_flag("dark", False, 0)
f.start_rollout("dark", [[0, 25], [60, 50], [120, 100]], 100)   # True
f.is_enabled("dark", "ida", 100)   # True   (20 < 25)
f.pause_rollout("dark", 130)       # True   (running time stays 30)
f.resume_rollout("dark", 500)      # True
f.explain("dark", "ann", 530)      # "rollout"  (running time 60)
f.explain("dark", "yul", 590)      # "default"  (finished)
```
