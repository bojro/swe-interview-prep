class TournamentLadder:
    """Level 2 reference: Level 1 plus standings and streaks. Matches arrive
    in order of play at this level, so a running streak counter is enough."""

    def __init__(self):
        self.players = {}   # player_id -> [wins, losses]
        self.streaks = {}   # player_id -> current streak (+wins / -losses)
        self.matches = {}   # match_id -> [winner_id, loser_id, played_at]

    # ---- Level 1 ----

    def add_player(self, player_id):
        if player_id in self.players:
            return False
        self.players[player_id] = [0, 0]
        self.streaks[player_id] = 0
        return True

    def record_match(self, match_id, winner_id, loser_id, played_at):
        if match_id in self.matches or winner_id == loser_id:
            return False
        if winner_id not in self.players or loser_id not in self.players:
            return False
        self.matches[match_id] = [winner_id, loser_id, played_at]
        self.players[winner_id][0] += 1
        self.players[loser_id][1] += 1
        self.streaks[winner_id] = max(self.streaks[winner_id], 0) + 1
        self.streaks[loser_id] = min(self.streaks[loser_id], 0) - 1
        return True

    def get_match(self, match_id):
        match = self.matches.get(match_id)
        return list(match) if match else None

    def get_record(self, player_id):
        record = self.players.get(player_id)
        return list(record) if record else None

    # ---- Level 2 ----

    def standings(self):
        ranked = sorted(self.players, key=lambda p: (-self.players[p][0], self.players[p][1], p))
        return [f"{p}({self.players[p][0]}-{self.players[p][1]})" for p in ranked]

    def current_streak(self, player_id):
        return self.streaks.get(player_id)
