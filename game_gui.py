"""CS 108 Final Project GUI


This module implements a GUI for the Zombie Survival game


@author: Tyler Voss (thv4)
@date: fall semester, 2020
"""


from Zombie_Survival import Game
from tkinter import *


class Game_GUI:
    """Runs a Graphical User Interface for the Zombie Survival Game
    """

    def __init__(self, window, width=850, height = 450):
        """Instantiate the simulation GUI window."""
        self.second = 5
        self.window = window
        self.width = width
        self.height = height
        self.canvas = Canvas(self.window, width=850, height=450, background='black')
        self.canvas.pack()
        self.game1 = Game()

        #Set the fonts
        self.font1 = ("System", "16")
        self.font2 = ("System", "26", "bold")

        #Create some photo objects
        self.photo1 = PhotoImage(file = "1.gif")
        self.photo2 = PhotoImage(file = "2.gif")
        self.photo3 = PhotoImage(file = "3.gif")
        self.photo4 = PhotoImage(file = "4.gif")
        self.photo5 = PhotoImage(file = "5.gif")
        self.photo6 = PhotoImage(file = "6.gif")
        self.photo7 = PhotoImage(file = "7.gif")
        self.photo8 = PhotoImage(file = "8.gif")
        self.photo9 = PhotoImage(file = "9.gif")
        self.photo10 = PhotoImage(file = "10.gif")
        self.photo11 = PhotoImage(file = "11.gif")
        self.photo12 = PhotoImage(file = "12.gif")

        self.gui_list = []

        #Set the starting image
        self.canvas.create_image(0,0, anchor=NW, image= self.photo1)

        #Set the title screen text
        self.title = Label(self.window, text="Welcome to Zombie Survival!", font = self.font2)
        self.title.pack()

        #Create the main label used for most of the text in the game
        self.label_var = StringVar()
        self.label = Label(self.window, textvariable=self.label_var, font = self.font1)
        self.label.pack()

        #Set the label to the first choice
        self.label_var.set(self.game1.introduction())

        #Create the entry bar
        self.entry_var = StringVar()
        self.entry = Entry(window, textvariable=self.entry_var, font=self.font1)
        self.entry.bind('<Return>', self.enter)
        self.entry.pack()

        #Create Enter and Quit buttons
        self.enter_button = Button(self.window, text = 'Enter', command= self.enter, font = self.font1)
        self.enter_button.pack()

        self.quit_button = Button(self.window, text = 'Quit', command= self.quit_game, font = self.font1)
        self.quit_button.pack()


        #Create sick label and inventory label
        self.sick_label_var= StringVar()
        self.sick_label = Label(self.window, textvariable=self.sick_label_var , font = self.font1)
        self.sick_label.pack()
        self.sick_label_var.set("")

        self.inventory_label_var= StringVar()
        self.inventory_label = Label(self.window, textvariable=self.inventory_label_var , font = self.font1)
        self.inventory_label.pack()
        self.inventory_label_var.set("")

        #Create play again button
        self.play_button = Button(self.window, text = 'Play Again', command= self.play_again, font = self.font1)
        self.play_button.pack()

        #Create timer label
        self.timer_label = Label(window, text= '', font=self.font2)
        self.timer_label.pack()

    def enter(self, event=None):
        '''Sets the main label to text from the Zombie_Survival game, updates the inventory, sets sickness level,
        creates the timer, and creates images.'''

        self.title.destroy()

        #Reset and creates timer
        self.second = 5
        self.create_timer()

        #Adds player input to lists
        self.game1.add_to_list(self.entry_var.get())
        self.add_to_gui_list(self.entry_var.get())

        #Set Labels
        self.label_var.set(self.game1.get_choice())
        self.inventory_label_var.set(self.set_inventory())
        self.sick_label_var.set(self.game1.set_sick())

        self.create_image()
        self.entry_var.set('')

    def set_inventory(self):
        '''Cleans up look of the inventory for the GUI'''
        self.gui_inventory = ', '.join(self.game1.send_inventory())
        return "Inventory: " + self.gui_inventory

    def add_to_gui_list(self, gui_action):
        '''Appends the player action to the gui_list list to keep track of each action taken.
            Creates an error label if the player action is not '1' or '2'.'''
        if gui_action == "1" or gui_action == "2":
            self.gui_list.append(gui_action)
        else:
            #Make sure the input is only '1' or '2'
            self.label_var.set(self.game1.get_choice())
            self.error_label = Label(self.window, text= "(Please Type '1' or '2' Only)", font=self.font1)
            self.error_label.pack()
            self.error_label.after(2000, self.error_label.destroy)


    def create_image(self):
        '''Creates an image on the canvas according to the choices made'''
        if self.gui_list == ["1", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo6)
        elif self.gui_list == ["2", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo7)
        elif self.gui_list == ["1", "1", "1", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo8)
        elif self.gui_list == ["1", "1", "1", "1", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo10)
        elif self.gui_list == ["1", "1", "1", "2", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo10)
        elif self.gui_list == ["1", "1", "1", "2", "1", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo10)
        elif self.gui_list == ["1", "1", "1", "1", "1", "2"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo10)
        elif self.gui_list == ["1", "1", "2", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo10)
        elif self.gui_list == ["1", "1", "2"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo6)
        elif self.gui_list == ["1", "1", "2", "1", "1"]:
            self.canvas.create_image(45,0, anchor=NW, image = self.photo10)
        elif self.gui_list == ["2", "1", "1", "1"]:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo9)

        #Game Over screens
        elif self.gui_list == ["2", "1", "2"] or self.gui_list == ["2", "2", "2"]:
            self.game_over_screen()
        elif self.gui_list == ["1", "1", "2", "1", "1", "1"]:
            self.game_over_screen()
        elif self.gui_list == ["1", "1", "1", "1", "1", "1"]:
            self.game_over_screen()
        elif self.gui_list == ["2", "1", "1", "1", "1", "1"]:
            self.game_over_screen()
        elif self.gui_list == ["1", "1", "1", "2", "1", "1", "2"]:
            self.game_over_screen()
        elif self.gui_list == ["1", "1", "1", "2", "1", "1", "1", "1", "1"]:
            self.game_over_screen()

        #Win Screens
        elif self.gui_list == ["1", "1", "1", "1", "1", "2", "1"]:
            self.win_screen()
        elif self.gui_list == ["1", "1", "2", "1", "1", "2"]:
            self.win_screen()
        elif self.gui_list == ["1", "1", "1", "2", "1", "2"]:
            self.win_screen()
        elif self.gui_list == ["1", "1", "2", "1", "2"]:
            self.win_screen()
        elif self.gui_list == ["2", "1", "1", "2", "1", "1"] or self.gui_list ==["2", "1", "1", "2", "1", "2"]:
            self.win_screen()
        elif self.gui_list == ["1", "1", "1", "1", "1", "2", "1"] or self.gui_list == ["1", "1", "1", "1", "1", "2", "2"]:
            self.win_screen()
        elif self.gui_list == ["2", "1", "1", "1", "1", "2", "1"] or self.gui_list == ["2", "1", "1", "1", "1", "2", "2"]:
            self.win_screen()
        elif self.gui_list == ["1", "1", "1", "2", "1", "1", "1", "1", "2"]:
            self.win_screen()

        #Set the default image
        else:
            self.canvas.create_image(0,0, anchor=NW, image = self.photo3)

    def game_over_screen(self):
        '''Sets the game over screen and destroys the entry and enter button'''
        self.canvas.create_image(0,0, anchor=NW, image = self.photo11)
        self.entry.destroy()
        self.enter_button.destroy()
        self.second = -100

    def win_screen(self):
        '''Sets the winning screen and destroys the entry and enter button'''
        self.canvas.create_image(0,0, anchor=NW, image = self.photo12)
        self.entry.destroy()
        self.enter_button.destroy()
        self.second = -100

    def timer(self):
        '''Creates a timer that counts down from 5 using an 'after' statement, and repeats
        the function as long as the second is greater than 1'''

        self.timer_label.config(text = self.second)
        if self.second >= 1:
            self.second = self.second - 1
            self.timer_label.after(2500, self.timer)
        elif self.second == -100:
            #self.second is set to "-100" if the player wins or loses to make the timer disappear
            self.timer_label.config(text = "")
        else:
            #If the timer gets to 0, the screen is set to 'Game Over'
            self.title.destroy()
            self.game_over_screen()
            self.game1.repeat_game()
            self.label_var.set("You took too long.\n10 zombies came from behind you and feasted on your flesh.\n Game Over \n(Press 'Play Again' or 'Quit'))")


    def create_timer(self):
        '''Creates the timer on the GUI screen'''
        self.timer_label.destroy()
        self.timer_label = Label(self.window, text= '', font=self.font2)
        self.timer_label.pack()
        self.timer()

    def quit_game(self):
        '''Quits the game'''
        root.destroy()

    def play_again(self):
        '''Repeats the game'''
        self.game1.repeat_game()

        #Destroy existing objects and create new ones
        self.title.destroy()
        self.label.destroy()
        self.entry.destroy()
        self.enter_button.destroy()
        self.quit_button.destroy()
        self.sick_label.destroy()
        self.inventory_label.destroy()
        self.play_button.destroy()

        self.gui_list = []
        self.timer_label.config(text='')
        self.second = -100

        self.canvas.create_image(0,0, anchor=NW, image= self.photo1)

        #Set the new title screen text
        self.title = Label(self.window, text="Welcome to Zombie Survival!", font = self.font2)
        self.title.pack()

        #Create the new main label used for most of the text in the game
        self.label_var = StringVar()
        self.label = Label(self.window, textvariable=self.label_var, font = self.font1)
        self.label.pack()
        #Set the label to the first choice
        self.label_var.set(self.game1.introduction())

        #Create the new entry bar
        self.entry_var = StringVar()
        self.entry = Entry(self.window, textvariable=self.entry_var, font=self.font1)
        self.entry.bind('<Return>', self.enter)
        self.entry.pack()

        #Create new Enter and Quit buttons
        self.enter_button = Button(self.window, text = 'Enter', command= self.enter, font = self.font1)
        self.enter_button.pack()

        self.quit_button = Button(self.window, text = 'Quit', command= self.quit_game, font = self.font1)
        self.quit_button.pack()


        #Create new sick label and inventory label
        self.sick_label_var= StringVar()
        self.sick_label = Label(self.window, textvariable=self.sick_label_var , font = self.font1)
        self.sick_label.pack()
        self.sick_label_var.set("")

        self.inventory_label_var= StringVar()
        self.inventory_label = Label(self.window, textvariable=self.inventory_label_var , font = self.font1)
        self.inventory_label.pack()
        self.inventory_label_var.set("")

        self.play_button = Button(self.window, text = 'Play Again', command= self.play_again, font = self.font1)
        self.play_button.pack()

        self.create_timer()

if __name__ == '__main__':
    root = Tk()
    root.title('Zombie Survival')
    app = Game_GUI(root)
    root.mainloop()
