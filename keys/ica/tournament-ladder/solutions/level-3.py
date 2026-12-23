class TournamentLadder:
    """Level 3 reference: results can arrive late, and points depend on the
    order of play.

    Nothing derived is stored. The matches are the only truth, and every
    query replays them in (played_at, order recorded) order. Slower than
    counters, but a late result costs nothing extra."""

    START = 1000

    def __init__(self):
        self.players = set()
        self.matches = {}   # match_id -> {"id", "winner", "loser", "at", "seq"}

    def _replay(self):
        """Replay all matches in order of play; return per-player and per-match results."""
        stats = {p: {"points": self.START, "wins": 0, "losses": 0, "streak": 0} for p in self.players}
        stakes = {}
        for m in sorted(self.matches.values(), key=lambda m: (m["at"], m["seq"])):
            w, l = stats[m["winner"]], stats[m["loser"]]
            stakes[m["id"]] = stake = l["points"] // 10
            w["points"] += stake
            l["points"] -= stake
            w["wins"] += 1
            l["losses"] += 1
            w["streak"] = max(w["streak"], 0) + 1
            l["streak"] = min(l["streak"], 0) - 1
        return stats, stakes

    def _stat(self, player_id, key):
        return self._replay()[0][player_id][key] if player_id in self.players else None

    # ---- Level 1 ----

    def add_player(self, player_id):
        if player_id in self.players:
            return False
        self.players.add(player_id)
        return True

    def record_match(self, match_id, winner_id, loser_id, played_at):
        if match_id in self.matches or winner_id == loser_id:
            return False
        if winner_id not in self.players or loser_id not in self.players:
            return False
        self.matches[match_id] = {
            "id": match_id, "winner": winner_id, "loser": loser_id,
            "at": played_at, "seq": len(self.matches),
        }
        return True

    def get_match(self, match_id):
        m = self.matches.get(match_id)
        return [m["winner"], m["loser"], m["at"]] if m else None

    def get_record(self, player_id):
        if player_id not in self.players:
            return None
        s = self._replay()[0][player_id]
        return [s["wins"], s["losses"]]

    # ---- Level 2 ----

    def standings(self):
        stats, _ = self._replay()
        ranked = sorted(stats, key=lambda p: (-stats[p]["wins"], stats[p]["losses"], p))
        return [f"{p}({stats[p]['wins']}-{stats[p]['losses']})" for p in ranked]

    def current_streak(self, player_id):
        return self._stat(player_id, "streak")

    # ---- Level 3 ----

    def get_points(self, player_id):
        return self._stat(player_id, "points")

    def ladder(self, n):
        stats, _ = self._replay()
        ranked = sorted(stats, key=lambda p: (-stats[p]["points"], -stats[p]["wins"], p))
        return [f"{p}({stats[p]['points']})" for p in ranked[:n]]

    def match_stake(self, match_id):
        return self._replay()[1].get(match_id)
