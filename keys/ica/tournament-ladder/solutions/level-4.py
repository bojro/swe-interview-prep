class TournamentLadder:
    """Level 4 reference: results can be overturned, players disqualified, and
    the latest correction undone.

    The Level 3 design carries this level: matches are the only stored truth
    and everything else is replayed from them. A correction edits the match
    list (swap two fields, or set a flag) and pushes one entry on a stack
    that says how to reverse it."""

    START = 1000

    def __init__(self):
        self.players = set()
        self.banned = set()      # disqualified ids, cannot register again
        self.matches = {}        # match_id -> {"id", "winner", "loser", "at", "seq", "struck"}
        self.corrections = []    # stack of (kind, target_id, match ids it struck)

    def _replay(self):
        """Replay the matches that count, in order of play."""
        stats = {p: {"points": self.START, "wins": 0, "losses": 0, "streak": 0} for p in self.players}
        stakes = {}
        live = [m for m in self.matches.values() if not m["struck"]]
        for m in sorted(live, key=lambda m: (m["at"], m["seq"])):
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

    def _swap(self, match_id):
        m = self.matches[match_id]
        m["winner"], m["loser"] = m["loser"], m["winner"]

    # ---- Level 1 ----

    def add_player(self, player_id):
        if player_id in self.players or player_id in self.banned:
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
            "at": played_at, "seq": len(self.matches), "struck": False,
        }
        return True

    def get_match(self, match_id):
        m = self.matches.get(match_id)
        return [m["winner"], m["loser"], m["at"]] if m and not m["struck"] else None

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

    # ---- Level 4 ----

    def overturn_match(self, match_id):
        if self.get_match(match_id) is None:
            return False
        self._swap(match_id)
        self.corrections.append(("overturn", match_id, []))
        return True

    def disqualify(self, player_id):
        if player_id not in self.players:
            return None
        struck = [
            m["id"] for m in self.matches.values()
            if not m["struck"] and player_id in (m["winner"], m["loser"])
        ]
        for match_id in struck:
            self.matches[match_id]["struck"] = True
        self.players.remove(player_id)
        self.banned.add(player_id)
        self.corrections.append(("disqualify", player_id, struck))
        return len(struck)

    def undo_correction(self):
        if not self.corrections:
            return None
        kind, target, struck = self.corrections.pop()
        if kind == "overturn":
            self._swap(target)
        else:
            for match_id in struck:
                self.matches[match_id]["struck"] = False
            self.banned.remove(target)
            self.players.add(target)
        return f"{kind}:{target}"
