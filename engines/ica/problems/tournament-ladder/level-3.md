# Level 3: Late Results and Ladder Points

Two things change at once. Results can now be reported late, so the order of the calls is no longer the order of play. And the ladder gets points, which depend on that order.

## Changes

### The ordering guarantee is gone
`record_match` can now be called with any `played_at`, including one earlier than matches already recorded. From now on, **order of play** means by `played_at`, earliest first; matches with the same `played_at` are ordered by which was recorded first.

Everything that depends on order must follow order of play, not the order of the calls. So far that means `current_streak`.

## Ladder Points

Points are defined by replaying history:

1. Give every registered player 1000 points.
2. Go through all recorded matches in order of play. In each match the loser gives up one tenth of the points they hold at that moment, rounded down (`loser_points // 10`), and the winner gains exactly that amount. That amount is the match's **stake**.

A result reported late slots into its place in the order of play, and every later match is worked out again with the points the players would have held then. A player who registers after matches were recorded still starts from 1000.

## New Operations

### `get_points(player_id)`
Return the player's points after all recorded matches, or `None` if the player is not registered.

### `ladder(n)`
Return up to `n` registered players as strings `"<player_id>(<points>)"`. Order by points, most first. Players with equal points are ordered by wins, most first, then by player id ascending. `n` is always a positive integer; if there are fewer than `n` players, return them all.

### `match_stake(match_id)`
Return the stake of the match as the history stands now, or `None` if there is no such match.

## Examples

```
ladder.add_player("ana"); ladder.add_player("bo"); ladder.add_player("cy")
ladder.record_match("m2", "cy", "bo", 20)   # bo loses 100: cy 1100, bo 900
ladder.match_stake("m2")                    # 100
ladder.record_match("m1", "ana", "bo", 10)  # reported late, played first
# replay: m1 takes 100 from bo, then m2 takes 90 from bo's 900
ladder.match_stake("m2")                    # 90
ladder.get_points("bo")                     # 810
ladder.ladder(2)                            # ["ana(1100)", "cy(1090)"]
ladder.current_streak("bo")                 # -2
```
