# Tournament Ladder

Build the record keeper for a club ladder: players register, match results are reported, and the ladder ranks everyone by points that move from loser to winner.

## What You're Building

A class called `TournamentLadder`. It starts with players, matches and win/loss records, then grows standings and streaks, results that are reported late with points that depend on the order of play, and finally corrections: overturned results, disqualified players, and undo.

## Levels

1. **Players and Matches**: register players, record results, read records
2. **Standings and Streaks**: the standings table and each player's current run
3. **Late Results and Ladder Points**: results arrive out of order, and points are replayed in order of play
4. **Corrections**: overturn a match, disqualify a player, undo the last correction
