# Level 4: Corrections

Results get disputed. The ladder must accept corrections to history, answer as if history had always been the corrected one, and be able to take the latest correction back.

## New Operations

### `overturn_match(match_id)`
Swap the winner and the loser of a match. Return `True`, or `False` if there is no such match or it has been struck. A match can be overturned more than once; each call swaps again.

### `disqualify(player_id)`
Throw a player out. Every match the player took part in that is not already struck becomes struck, and the player stops being registered. Return the number of matches struck by this call (possibly `0`), or `None` if the player is not registered.

### `undo_correction()`
Reverse the most recent correction that has not been undone, and return `"overturn:<match_id>"` or `"disqualify:<player_id>"`. Return `None` if nothing is left to undo. The corrections are the successful calls to `overturn_match` and `disqualify`. They are undone strictly latest first, and an undone correction is gone for good.

## Rules

**Corrected history.** After any correction or undo, every method answers as if the matches had been recorded that way from the start: records, standings, streaks, points, stakes and the ladder. Changing an early match changes the stake of every later match that depends on it.

**Struck matches** count for nothing. `get_match` and `match_stake` return `None` for them. Their ids stay taken, so `record_match` with such an id returns `False`.

**Disqualified players.** While the disqualification stands, the id is not registered: every method treats it as unknown, and `add_player` with it returns `False`.

**Undoing a disqualification** registers the player again and restores exactly the matches that call struck. A match that an earlier disqualification of the opponent had already struck stays struck.

## Examples

```
ladder.add_player("ana"); ladder.add_player("bo"); ladder.add_player("cy")
ladder.record_match("m1", "ana", "bo", 10)   # ana 1100, bo 900
ladder.record_match("m2", "cy", "bo", 20)    # stake 90: cy 1090, bo 810
ladder.overturn_match("m1")                  # True: bo 1100, ana 900
ladder.match_stake("m2")                     # 110
ladder.disqualify("cy")                      # 1
ladder.get_points("bo")                      # 1100
ladder.add_player("cy")                      # False
ladder.undo_correction()                     # "disqualify:cy"
ladder.undo_correction()                     # "overturn:m1"
ladder.get_points("bo")                      # 810
ladder.undo_correction()                     # None
```
