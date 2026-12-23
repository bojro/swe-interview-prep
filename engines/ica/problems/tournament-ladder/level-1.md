# Level 1: Players and Matches

Register players and record who beat whom. Every match has exactly one winner and one loser.

## Operations

### `add_player(player_id)`
Register a player. Return `True`, or `False` if a player with this id is already registered.

### `record_match(match_id, winner_id, loser_id, played_at)`
Record a result and return `True`. `played_at` is an integer timestamp saying when the match was played. Return `False`, recording nothing, if:
- a match with this `match_id` was recorded before,
- the winner or the loser is not a registered player,
- the winner and the loser are the same player.

A call that returns `False` does not use up the match id.

### `get_match(match_id)`
Return `[winner_id, loser_id, played_at]`, or `None` if there is no such match.

### `get_record(player_id)`
Return `[wins, losses]` for a registered player, or `None` if the player is not registered. A player with no matches has `[0, 0]`.

## Examples

```
ladder = TournamentLadder()
ladder.add_player("ana")                      # True
ladder.add_player("bo")                       # True
ladder.record_match("m1", "ana", "bo", 10)    # True
ladder.record_match("m1", "bo", "ana", 20)    # False, m1 is taken
ladder.record_match("m2", "ana", "zed", 20)   # False, zed is not registered
ladder.get_match("m1")                        # ["ana", "bo", 10]
ladder.get_record("ana")                      # [1, 0]
ladder.get_record("zed")                      # None
```

## Constraints

- Ids contain only letters, digits and underscores
- In Levels 1 and 2, matches are always recorded in the order they were played: each successful `record_match` has a `played_at` larger than that of every match recorded before it
- A failed call changes nothing
