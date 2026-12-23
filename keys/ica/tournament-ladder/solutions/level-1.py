class TournamentLadder:
    """Level 1 reference: players, matches and win/loss records."""

    def __init__(self):
        self.players = {}   # player_id -> [wins, losses]
        self.matches = {}   # match_id -> [winner_id, loser_id, played_at]

    def add_player(self, player_id):
        if player_id in self.players:
            return False
        self.players[player_id] = [0, 0]
        return True

    def record_match(self, match_id, winner_id, loser_id, played_at):
        if match_id in self.matches or winner_id == loser_id:
            return False
        if winner_id not in self.players or loser_id not in self.players:
            return False
        self.matches[match_id] = [winner_id, loser_id, played_at]
        self.players[winner_id][0] += 1
        self.players[loser_id][1] += 1
        return True

    def get_match(self, match_id):
        match = self.matches.get(match_id)
        return list(match) if match else None

    def get_record(self, player_id):
        record = self.players.get(player_id)
        return list(record) if record else None
