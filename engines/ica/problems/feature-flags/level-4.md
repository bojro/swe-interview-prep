# Level 4: Versions and Rollback

Each flag keeps a numbered history of its configuration, and any earlier version can be restored. Level 3 rules, timestamps included, still apply.

## Versions

A flag's **configuration** is its default state plus its full set of rules. Overrides, users and rollouts are not part of it.

Versions are numbered from 1 per flag. A new version, holding the configuration as it is right after the change, is recorded each time one of these happens:

| Cause | When |
|---|---|
| `created` | `create_flag` returns `True` (version 1) |
| `set_enabled` | `set_enabled` returns `True`, even if the value did not change |
| `add_rule` | `add_rule` returns `True` |
| `rollout_complete` | a rollout finishes and turns the flag on |
| `rollback` | `rollback` returns `True` |

Nothing else records a version, and failed calls record none. A rollout removed by `set_enabled` or `rollback` has not finished.

Each version carries the timestamp at which the change took effect. For `rollout_complete` that is the moment the rollout finished, which can be earlier than the call that noticed it, and it is recorded before anything that call does itself.

## New Operations

### `get_versions(flag_id, timestamp)`
Return the flag's versions, oldest first, each as `"<number>:<timestamp>:<cause>"`. Return `None` if the flag does not exist.

### `rollback(flag_id, version, timestamp)`
Make the flag's default state and rules equal to those stored in `version`, remove its rollout if it has one (running or paused), and record a new version with cause `rollback`. Overrides are untouched. Return `True`.

Return `False` and change nothing if the flag does not exist, or if `version` is not the number of an existing version lower than the current (latest) one. The current version is judged after any rollout due by `timestamp` has finished and recorded its own version.

Versions are never changed or removed, so a rollback can itself be rolled back.

## Example

```
f.create_flag("dark", False, 1)
f.set_user("ann", {"plan": "pro"}, 1)
f.add_rule("dark", "r1", "plan", "pro", False, 5, 2)
f.start_rollout("dark", [[0, 50], [30, 100]], 10)
f.get_versions("dark", 60)
# ["1:1:created", "2:2:add_rule", "3:40:rollout_complete"]
f.rollback("dark", 3, 61)            # False  (3 is the current version)
f.rollback("dark", 1, 70)            # True
f.explain("dark", "ann", 70)         # "default"
f.is_enabled("dark", "ann", 70)      # False
f.get_versions("dark", 71)
# ["1:1:created", "2:2:add_rule", "3:40:rollout_complete", "4:70:rollback"]
```
