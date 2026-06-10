import getpass

# ============================================
#  Rock, Paper, Scissors – Player vs Player
# ============================================

VALID_CHOICES = ["rock", "paper", "scissors"]

OUTCOMES = {
    ("rock", "scissors"):   ("Player 1", "Rock Smashes Scissors!!!"),
    ("scissors", "rock"):   ("Player 2", "Rock Smashes Scissors!!!"),
    ("paper", "rock"):      ("Player 1", "Paper Covers Rock!!!"),
    ("rock", "paper"):      ("Player 2", "Paper Covers Rock!!!"),
    ("scissors", "paper"):  ("Player 1", "Scissors Cuts Paper!!!"),
    ("paper", "scissors"):  ("Player 2", "Scissors Cuts Paper!!!"),
}


def get_player_choice(player_name: str) -> str:
    """Prompt a player for their choice, hiding input so the other can't see."""
    while True:
        # getpass hides the typed text (works in terminals)
        choice = getpass.getpass(
            prompt=f"{player_name}, enter your choice (rock / paper / scissors): "
        ).strip().lower()

        if choice in VALID_CHOICES:
            return choice
        else:
            print(f"  ❌ Invalid choice '{choice}'. Please type rock, paper, or scissors.\n")


def determine_winner(p1: str, p2: str):
    """
    Returns a tuple: (winner_label, description)
    winner_label is 'Player 1', 'Player 2', or 'Tie'
    """
    if p1 == p2:
        return "Tie", "It's a Tie!!!"

    winner, description = OUTCOMES[(p1, p2)]
    return winner, description


def print_separator(char="─", width=48):
    print(char * width)


def play_round(round_num: int) -> str:
    """Play a single round and return the winner label."""
    print_separator()
    print(f"  ⚔️   ROUND {round_num}")
    print_separator()

    # Get inputs with hidden text so players can't peek
    p1_choice = get_player_choice("🧑 Player 1")
    print()  # spacing between prompts
    p2_choice = get_player_choice("🧑 Player 2")
    print()

    print(f"  Player 1 chose : {p1_choice.upper()}")
    print(f"  Player 2 chose : {p2_choice.upper()}")
    print()

    winner, description = determine_winner(p1_choice, p2_choice)

    if winner == "Tie":
        print(f"  🤝  {description}")
    else:
        print(f"  🏆  {winner} wins! — {description}")

    return winner


def display_scores(scores: dict, rounds_played: int):
    print_separator("═")
    print("  📊  SCOREBOARD")
    print_separator("═")
    print(f"  🧑 Player 1 : {scores['Player 1']} win(s)")
    print(f"  🧑 Player 2 : {scores['Player 2']} win(s)")
    print(f"  🤝 Ties     : {scores['Tie']} tie(s)")
    print(f"  📌 Rounds   : {rounds_played}")
    print_separator("═")


def get_rounds() -> int:
    """Ask how many rounds to play."""
    while True:
        try:
            rounds = int(input("  How many rounds do you want to play? (e.g. 3, 5, 7): ").strip())
            if rounds > 0:
                return rounds
            print("  ❌ Please enter a number greater than 0.")
        except ValueError:
            print("  ❌ Invalid input. Please enter a whole number.")


def main():
    print()
    print("╔══════════════════════════════════════════════╗")
    print("║     ROCK  PAPER  SCISSORS – Player vs Player ║")
    print("╚══════════════════════════════════════════════╝")
    print()

    scores = {"Player 1": 0, "Player 2": 0, "Tie": 0}
    rounds_played = 0

    total_rounds = get_rounds()
    print()

    for round_num in range(1, total_rounds + 1):
        winner = play_round(round_num)
        scores[winner] += 1
        rounds_played += 1

        print()
        # Ask to continue only if there are more rounds left
        if round_num < total_rounds:
            input("  Press Enter for the next round...")
            print()

    # Final results
    print()
    display_scores(scores, rounds_played)
    print()

    # Determine overall winner
    if scores["Player 1"] > scores["Player 2"]:
        print("  🎉  PLAYER 1 IS THE CHAMPION!")
    elif scores["Player 2"] > scores["Player 1"]:
        print("  🎉  PLAYER 2 IS THE CHAMPION!")
    else:
        print("  🤝  IT'S AN OVERALL TIE! What a match!")

    print()
    print("  Thanks for playing! 🎮")
    print()


if __name__ == "__main__":
    main()
