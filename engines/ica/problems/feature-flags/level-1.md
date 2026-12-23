# Level 1: Flags and Overrides

Create flags, switch them on and off, and pin a flag to a fixed state for one user.

Every flag has a **default state**, on (`True`) or off (`False`), which applies to every user. An **override** fixes the flag's state for one user, whatever the default is.

## Operations

### `create_flag(flag_id, enabled)`
Create a flag whose default state is `enabled`. Return `True`. If the id is already in use, change nothing and return `False`.

### `set_enabled(flag_id, enabled)`
Set the flag's default state. Return `True`, or `False` if the flag does not exist. Overrides are not touched.

### `set_override(flag_id, user_id, enabled)`
Return `False` if the flag does not exist. Otherwise:

- if `enabled` is `True` or `False`, fix the flag to that state for this user, replacing any override they already have, and return `True`;
- if `enabled` is `None`, remove the user's override: return `True` if there was one, `False` if there was none.

The user does not need to be known in any other way.

### `is_enabled(flag_id, user_id)`
Return the user's override if they have one, otherwise the flag's default state. Return `None` if the flag does not exist.

## Example

```
f = FlagService()
f.create_flag("dark", False)             # True
f.is_enabled("dark", "ann")              # False
f.set_override("dark", "ann", True)      # True
f.is_enabled("dark", "ann")              # True
f.is_enabled("dark", "ben")              # False
f.set_enabled("dark", True)              # True
f.set_override("dark", "ann", None)      # True
f.set_override("dark", "ann", None)      # False
f.is_enabled("ghost", "ann")             # None
```
