class TournamentLadder:
    """Players and the results of the matches between them.

    Every match has one winner, one loser and a played_at timestamp.
    """

    def __init__(self):
        pass

    def add_player(self, player_id: str) -> bool:
        """Register a player. Returns False if the id is already registered."""
        pass

    def record_match(self, match_id: str, winner_id: str, loser_id: str, played_at: int) -> bool:
        """Record a result. Returns False if it cannot be recorded."""
        pass

    def get_match(self, match_id: str) -> list | None:
        """Return [winner_id, loser_id, played_at], or None if there is no such match."""
        pass

    def get_record(self, player_id: str) -> list | None:
        """Return [wins, losses], or None if the player is not registered."""
        pass
