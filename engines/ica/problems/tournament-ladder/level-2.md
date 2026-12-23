# Level 2: Standings and Streaks

Add the two tables a club puts on the wall: the overall standings, and who is on a run.

## New Operations

### `standings()`
Return every registered player as a string `"<player_id>(<wins>-<losses>)"`. Order by wins, most first. Players with equal wins are ordered by losses, fewest first. Players equal on both are ordered by player id ascending.

### `current_streak(player_id)`
Look at the player's matches in order of play. If the latest one was a win, return the number of wins in a row ending at that match, as a positive number. If it was a loss, return the number of losses in a row ending there, as a negative number. Return `0` for a player with no matches and `None` for a player who is not registered.

## Examples

```
ladder.add_player("ana"); ladder.add_player("bo"); ladder.add_player("cy")
ladder.record_match("m1", "ana", "bo", 1)
ladder.record_match("m2", "bo", "ana", 2)
ladder.record_match("m3", "ana", "bo", 3)
ladder.record_match("m4", "ana", "cy", 4)
ladder.standings()               # ["ana(3-1)", "bo(1-2)", "cy(0-1)"]
ladder.current_streak("ana")     # 2
ladder.current_streak("bo")      # -1
ladder.current_streak("zed")     # None
```

## Constraints

- Ids are compared as plain strings (`"p10"` sorts before `"p2"`)
- Neither operation changes any state
