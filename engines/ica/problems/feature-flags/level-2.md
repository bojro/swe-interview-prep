# Level 2: Targeting Rules

Flags can target groups of users by attribute, and the service can explain its decisions.

A user can be registered with **attributes**, a dictionary of string names to string values such as `{"plan": "pro"}`. A user who was never registered has none.

A **rule** belongs to one flag. It names one attribute and one value and says whether the flag is on or off for users who match. A user matches when they have that attribute with exactly that value.

A flag's rules are tried in order: higher `priority` first, and for equal priority the smaller `rule_id` first. The first rule the user matches decides. The decision for a flag and a user is now:

1. the user's override, if there is one;
2. otherwise the first matching rule, if there is one;
3. otherwise the flag's default state.

## New Operations

### `set_user(user_id, attributes)`
Register the user with these attributes (the dictionary may be empty). If the user is already registered, the new dictionary replaces the old one completely. Return `True` if the user was new, `False` if not.

### `add_rule(flag_id, rule_id, attribute, value, enabled, priority)`
Add a rule to the flag. `enabled` is the result for matching users and `priority` is an integer. Return `True`. Return `False` and change nothing if the flag does not exist or already has a rule with this `rule_id`. Different flags may use the same `rule_id`.

### `explain(flag_id, user_id)`
Return what decided the flag for this user: `"override"`, `"rule:<rule_id>"` or `"default"`. Return `None` if the flag does not exist.

`is_enabled` now follows the three-step decision.

## Example

```
f = FlagService()
f.create_flag("dark", False)
f.set_user("ann", {"plan": "pro", "country": "CA"})      # True
f.add_rule("dark", "pro-on", "plan", "pro", True, 5)     # True
f.add_rule("dark", "ca-off", "country", "CA", False, 9)  # True
f.is_enabled("dark", "ann")                              # False
f.explain("dark", "ann")                                 # "rule:ca-off"
f.explain("dark", "ben")                                 # "default"
```
