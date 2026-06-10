import random

def get_choices():
    player_choice = input("Enter your Choice :- (rock, paper, scissors) : \n")
    options = ["rock", "paper", "scissors \n"]
    computer_choice = random.choice(options)
    choices = {"player" : player_choice,"computer" : computer_choice}
    return choices

def win(player, computer):
    print(f"You Choose {player} Computer Choose {computer}")
    if player == computer:
        return "It's a Tie !!!"
    elif player == "rock":
        if computer == "scissors":
            print("You Wins!!! \n")
            return "Rock Smashes Scissors !!!"
        else: 
            print("You Loose !!! \n")
            return "Paper Covers Rock !!!"
    elif player == "paper":
        if computer == "rock":
            print("You Wins !!!! \n")
            return "Paper Covers Rock !!!"
        else:
            print("You Loose !!! \n")
            return "Scissors cuts Paper !!!"
    elif player == "scissors":
        if computer == "rock":
            print("You Loose !!! \n")
            return "Rock Smashes Scissors !!!"
        else:
            print("You Win !!! \n")
            return "Scissors cuts Paper !!!"   
    
choices = get_choices()
result = win(choices["player"], choices["computer"])
print(result)

