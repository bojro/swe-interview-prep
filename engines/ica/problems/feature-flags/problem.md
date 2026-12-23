# Feature Flags

Build the service a product team uses to switch features on and off without shipping new code: named flags, per-user overrides, targeting rules, and rollouts that reach a growing share of users over time.

The whole problem is one question asked in more and more detail: for this flag and this user, right now, is the feature on, and why?

## What You're Building

A class called `FlagService`. It starts with on/off flags and per-user overrides, then adds targeting rules with priorities, then staged rollouts that advance with time and can be paused, and finally a version history of each flag's configuration with rollback.

## Levels

1. **Flags and Overrides**: create and switch flags, pin a flag on or off for one user
2. **Targeting Rules**: user attributes, prioritised rules, and an explanation of each decision
3. **Staged Rollouts**: every call carries a timestamp, and a rollout widens in stages, can be paused, and finishes on its own
4. **Versions and Rollback**: every configuration change is a numbered version that can be restored

## Ground rules for every level

- Ids, attribute names and attribute values are non-empty, case-sensitive strings. Sort and compare them as plain strings.
- `True` and `False` are real booleans, never strings.
- Arguments always have the right type. Handle only the failure cases each level names.
