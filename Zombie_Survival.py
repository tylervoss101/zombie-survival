"""CS 108 Final Project Game


This module implements a model of the Zombie Survival Game


@author: Tyler Voss (thv4)
@date: fall semester, 2020
"""


class Game:
    '''This class is used to make a Zombie Survival game'''
    def __init__(self):
        self.length = 0
        self.player_action = []
        self.inventory = []
        self.sick = False

    def add_to_list(self, action):
        '''Appends an input to the player_action list to keep track of each action taken'''
        if action == "1" or action == "2":
            self.player_action.append(action)
            print(self.player_action)
        else:
            return "Please Type 1 or 2 Only"


    def set_sick(self):
        '''Returns sickness text if self.sick is set to True'''
        if self.sick == True:
            return "(You are sick)"
        else:
            return ""

    def send_inventory(self):
        '''Returns inventory list'''
        return self.inventory

    def repeat_game(self):
        '''Resets the game'''
        self.player_action = []
        self.inventory = []
        self.sick = False

    def get_choice(self):
        '''Uses the player_actions list to return text and add items to inventory.'''
        self.length = len(self.player_action)

        if self.length == 0:
            return self.introduction_2()

        elif self.length == 1:
            if self.player_action == ["1"]:
                return self.choice_1()
            elif self.player_action == ["2"]:
                return self.choice_2()

        elif self.length == 2:
            if self.player_action ==["1", "1"] or self.player_action == ["1","2"]:
                self.player_action = ["1", "1"]
                return self.choice_11()
            elif self.player_action ==["2", "2"] or self.player_action == ["2", "1"]:
                self.player_action = ["2", "1"]
                return self.choice_21()

        elif self.length == 3:
            if self.player_action ==["1", "1", "1"] :
                self.inventory.append("empty water bottle")
                self.inventory.append("bloody clothes")
                return self.choice_111()
            elif self.player_action == ["1", "1", "2"]:
                self.inventory.append("water bottle")
                self.inventory.append("canned vegetables")
                self.inventory.append("double-barrel shotgun")
                return self.choice_112()
            elif self.player_action ==["2", "1", "1"]:
                return self.choice_211()
            elif self.player_action ==["2", "1", "2"]:
                return self.choice_212()

        elif self.length == 4:
            if self.player_action ==["1", "1", "1", "1"] :
                self.sick = True
                return self.choice_1111()
            elif self.player_action ==["1", "1", "1", "2"] :
                self.inventory.append("twinkie")
                return self.choice_1112()
            elif self.player_action ==["1", "1", "2", "1"] or self.player_action == ["1", "1", "2", "2"]:
                self.player_action = ["1", "1", "2", "1"]
                return self.choice_1121()
            elif self.player_action ==["2", "1", "1", "1"]:
                self.inventory.append("rabbit")
                print(self.inventory)
                return self.choice_2111()
            elif self.player_action ==["2", "1", "1", "2"]:
                self.inventory.append("machete")
                return self.choice_2112()

        elif self.length == 5:
            if self.player_action == ["1", "1", "1", "1", "1"] or self.player_action ==["1", "1", "1", "1", "2"]:
                self.player_action = ["1", "1", "1", "1", "1"]
                return self.choice_1121()
            elif self.player_action ==["1", "1", "1", "2", "1"] or self.player_action ==["1", "1", "1", "2", "2"]:
                self.player_action = ["1", "1", "1", "2", "1"]
                return self.choice_1121()
            elif self.player_action == ["1", "1", "2", "1", "1"]:
                if "double-barrel shotgun" in self.inventory:
                    return self.choice_11211()
                else:
                    return self.choice_11211_death()
            elif self.player_action == ["1", "1", "2", "1", "2"]:
                return self.choice_11212()
            elif self.player_action ==["2", "1", "1", "2", "1"] or self.player_action == ["2", "1", "1", "2", "2"]:
                self.player_action =["2", "1", "1", "2", "1"]
                return self.choice_21121()
            elif self.player_action == ["2", "1", "1", "1", "1"] or self.player_action == ["2", "1", "1", "1", "2"]:
                self.player_action = ["2", "1", "1", "1", "1"]
                return self.choice_21111()

        elif self.length == 6:
            if self.player_action == ["1", "1", "1", "1", "1", "1"]:
                return self.choice_111111()
            elif self.player_action == ["1", "1", "1", "1", "1", "2"]:
                return self.choice_111112()
            elif self.player_action == ["1", "1", "1", "2", "1", "1"]:
                return self.choice_111211()
            elif self.player_action == ["1", "1", "1", "2", "1", "2"]:
                return self.choice_11212()
            elif self.player_action == ["1", "1", "2", "1", "1", "1"]:
                return self.choice_112111()
            elif self.player_action == ["1", "1", "2", "1", "1", "2"]:
                return self.choice_112112()
            elif self.player_action == ["2", "1", "1", "1", "1", "1"]:
                return self.choice_211111()
            elif self.player_action == ["2", "1", "1", "1", "1", "2"]:
                return self.choice_211112()
            elif self.player_action ==["2", "1", "1", "2", "1", "1"] or self.player_action ==["2", "1", "1", "2", "1", "2"]:
                self.player_action = ["2", "1", "1", "2", "1", "1"]
                return self.choice_211211()

        elif self.length == 7:
            if self.player_action == ["1", "1", "1", "1", "1", "2", "1"] or self.player_action == ["1", "1", "1", "1", "1", "2", "2"]:
                self.player_action =["1", "1", "1", "1", "1", "2", "1"]
                return self.choice_1111121()
            elif self.player_action == ["2", "1", "1", "1", "1", "2", "1"] or self.player_action == ["2", "1", "1", "1", "1", "2", "2"]:
                self.player_action =["2", "1", "1", "1", "1", "2", "1"]
                return self.choice_2111121()
            elif self.player_action == ["1", "1", "1", "2", "1", "1", "1"]:
                return self.choice_1112111()
            elif self.player_action == ["1", "1", "1", "2", "1", "1", "2"]:
                return self.choice_1112112()

        elif self.length == 8:
            if self.player_action == ["1", "1", "1", "2", "1", "1", "1", "1"]:
                return self.choice_11121111()

        elif self.length == 9:
            if self.player_action == ["1", "1", "1", "2", "1", "1", "1", "1", "1"]:
                return self.choice_111211111()
            elif self.player_action == ["1", "1", "1", "2", "1", "1", "1", "1", "2"]:
                return self.choice_111211112()


    #These functions contain the story elements.
    def introduction(self):
        return "It turns out Covid-19 has mutated into an extremely infectious disease \nthat turns all of its victims into zombies. \nYou wake up in the middle of a forest. \nThere is no one by you.\nWhat do you do? \n(1)Go Left (2)Go Right"
    def introduction_2(self):
        return "What do you do? \n(1)Go Left (2)Go Right"

    #Choices if player goes left
    def choice_1(self):
        return "You choose to go to the left! \nYou trek along a river, and you try to find any signs of people.\n(Press 1 to Continue)"
    def choice_11(self):
        return "Finally, you come across a bus and a house. \nWhich one do you choose? \n(1)Bus (2)House"
    def choice_111(self):
        return "You go inside the bus. \nAfter searching through the bus, you find an empty water bottle, \nsome bloody clothes, \nand a very old Twinkie. \nDo you choose to eat it?\n(1)Yes (2) No"
    def choice_1111(self):
        return "It tastes awful, \nbut it reminds you of your childhood, so you smile. \nYour stomach starts to hurt. \nYou head back outside the bus. \n (Press 1 to Continue)"
    def choice_111111(self):
        return "Before you can shoot him, your stomach explodes. \nYou collapse with pain.\n Maybe you shouldn't have eaten that Twinkie. \nGame Over\n(Press 'Play Again' or 'Quit')"
    def choice_1111121(self):
        return "You wake up in a medical tent with the man. \nHe says he gave you surgery to fix your stomach. \nHe says that this village contains all of the survivors in the area. \nYou are saved!"
    def choice_1112(self):
        return "Good choice. \nWho knows if that Twinkie had the virus. \nYou put the Twinkie in your pocket\n and head back outside the bus.\n(Press 1 to Continue)"
    def choice_111211(self):
        return "You are not sick and you are close to him, so strangle him from behind. \nYour heart races.\nHowever, 30 zombies heard him struggling and swarm you. \n What do you do? \n(1) Climb a tree (2)Try to fight all the zombies"
    def choice_1112111(self):
        return "You decide to climb the closest tree. \n Luckily, the zombies struggle to follow you up the tree. \n You laugh at the zombies. \n You decide to climb higher up the tree to get a better view of the forest.\n(Press 1 to Continue)"
    def choice_111112(self):
        return "As you yell for help, your stomach explodes. \nMaybe you shouldn't have eaten that Twinkie. \nHowever, the man picks you up as you pass out.\n(Press 1 to Continue)"
    def choice_112(self):
        return "You decide to check out the house. \nYou find an entire closet with a full water bottle, canned vegetables, and double barrel shotgun.\n(Press 1 to Continue)"
    def choice_1121(self):
        return "As you walk outside, you see someone in the distance. \n Do you attack him or call for help? \n(1)Attack (2) Call for help"
    def choice_11211(self):
        return "You fire your shotgun at the person, but you completely miss. \nThe person runs towards you. \nDo you try to shoot him again or try to talk to him?\n (1)Shoot again (2) Talk"
    def choice_11211_death(self):
        return "You charge full speed while screaming as loud as you can. \nBecause you have no weapons, you try to punch the person.\n He shoots you with his pistol and you die instantly. \nGame Over\n(Press 'Play Again' or 'Quit')"
    def choice_11212(self):
        return "You call for help as loud as you can. \nThe man comes out from cover and greets you!\n He tells you there is a village with all the remaining survivors close by. \n You are saved!\n(Press 'Play Again' or 'Quit')"
    def choice_112111(self):
        return "You shoot him in the chest and he collapses. \n However, 30 zombies heard the gunshot and swarm you.\n You shoot two zombies but there are too many of them and you get eaten alive. \n(Press 'Play Again' or 'Quit')"
    def choice_112112(self):
        return "You apologize to the man and tell him you thought he was a zombie. \nHe believes you and tells you there is a village close by with the remaining survivors. \nYou are saved!\n(Press 'Play Again' or 'Quit')"
    def choice_1112112(self):
        return "You punch two or three zombies before getting swarmed by the other 20 zombies.\nGame Over\n(Press 'Play Again' or 'Quit')"
    def choice_11121111(self):
        return "As you reach the top of the tree, you see smoke in one direction \nand you see a cluster of tents in the other direction.\n Where do you want to go? \n(1) Smoke (2) Tents"
    def choice_111211111(self):
        return "You decide to head in the direction of the smoke. \nAfter walking for miles, you reach a burning pile of zombies. \n Unfortunately, other zombies also saw the smoke, and a horde of them charge at you. \nGame Over!\n (Press 'Play Again' or 'Quit')"
    def choice_111211112(self):
        return "You decide to head in the direction of the tents. \nAfter walking for miles, you reach a small village and are welcomed inside. \nYou win! \n(Press 'Play Again' or 'Quit')"

    #Choices if player goes right
    def choice_2(self):
        return "You choose to go to the right! \nYou trek through the wilderness.\n You can't see anyone, but you do hear a faint groaning in the distance. \n(Press 1 to Continue)"
    def choice_21(self):
        return "You stumble across a zombie!\nHe lunges at you and tries to bite your hand.\n What do you do?\n(1)Run (2)Fight"
    def choice_211(self):
        return "Good choice. \nThat zombie was much bigger than you and would definitely had eaten you. \nYou outrun the zombie with ease. \n You keep running until you see some rustling in a bush. \nDo you want to check it out? \n(1) Yes (2) No "
    def choice_2111(self):
        return "You find a little rabbit nibbling on someone's finger. \nHow cute. \nYou decide to keep the rabbit as your pet.\n(Press 1 to Continue)"
    def choice_21111(self):
        return "Three zombies approach you!\n Do you feed your rabbit to them or keep the rabbit and run? \n(1)Give them rabbit (2) Run with rabbit"
    def choice_211111(self):
        return "You throw the rabbit at the zombies, but the zombies ignore it.\n They continue towards you and eat you alive. \nGame Over\n(Press 'Play Again' or 'Quit')"
    def choice_211112(self):
        return "You couldn't bear to leave your new friend.\nThe rabbit looks grateful. \n You and the rabbit find a cave to hide in.\n (Press 1 to Continue)"
    def choice_2111121(self):
        return "When exploring the cave, you find a secret supply of food, water, and weapons!\n This should last for years!\n You Win!\n (Press 'Play Again' or 'Quit')"
    def choice_211211(self):
        return "You use your machete to craft a shelter.\n This should keep you safe from the zombies! You Win!\n(Press 'Play Again' or 'Quit')"
    def choice_2112(self):
        return "You sprint away from the bush as fast as you can. \nNow you are out of breath.\n However, you do see something in the corner of your eye. \n You take a machete that is sticking out of one of the trees!\n(Press 1 to Continue)"
    def choice_21121(self):
        return "Two more zombies emerge from behind you. \nLuckily, you have your new machete! You decapitate them with ease.\n (Press 1 to Continue)"
    def choice_212(self):
        return "You don’t have any weapons on you, \nso you punch the zombie in the face. \nThe zombie is not affected by this at all, and he bites your hand off. \nYou are slowly eaten to death. \nGame Over! \n(Press 'Play Again' or 'Quit')"



#Create some tests
if __name__ == '__main__':
    game2 = Game()
    assert game2.choice_1() == "You choose to go to the left! \nYou trek along a river, and you try to find any signs of people.\n(Press 1 to Continue)"
    assert game2.choice_2() == "You choose to go to the right! \nYou trek through the wilderness.\n You can't see anyone, but you do hear a faint groaning in the distance. \n(Press 1 to Continue)"
    assert game2.add_to_list("h") == "Please Type 1 or 2 Only"
    assert game2.add_to_list(" ") == "Please Type 1 or 2 Only"
    assert game2.add_to_list("16") == "Please Type 1 or 2 Only"

    game2.player_action.append("1")
    assert game2.get_choice() == "You choose to go to the left! \nYou trek along a river, and you try to find any signs of people.\n(Press 1 to Continue)"
    game2.player_action.append("2")
    assert game2.get_choice() == "Finally, you come across a bus and a house. \nWhich one do you choose? \n(1)Bus (2)House"

    game2.sick = True
    assert game2.set_sick() == "(You are sick)"

    assert game2.send_inventory() == []
    game2.inventory.append("water bottle")
    assert game2.send_inventory() == ["water bottle"]
