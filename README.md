<p align="center">
  <a href="https://michaellomuscio.github.io/lower-thy-expectations/"><img src="media/banner.webp" width="100%" alt="The title Lower Thy Expectations above a fight on a red carpet: a fighter glowing with a healing spell, a wizard, a mushroom healer, an archer, a small dragon, and a slime face a giant, furious tomato. The tiles it is about to hit glow red."></a>
</p>

# Lower Thy Expectations

A turn-based dungeon crawl, fifteen floors deep. You take a step, then everybody else takes a step. You hit something, it drops a hat, and the hat is better than your hat. Down you go.

**Play it in your browser: [michaellomuscio.github.io/lower-thy-expectations](https://michaellomuscio.github.io/lower-thy-expectations/)**

Free. Nothing to install, no account, nothing to buy. It is made for a phone held upright in one hand, and it is just as happy on a computer.

<table>
  <tr>
    <td width="33%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="media/clip-explore-still.webp"><img src="media/clip-explore.webp" alt="A cleric walks through mossy caves with glowing mushrooms and slime puddles. The small map in the corner fills in on the way."></picture></td>
    <td width="33%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="media/clip-fight-still.webp"><img src="media/clip-fight.webp" alt="A wizard in a crystal cave: chain lightning jumps between monsters, a meteor sets the floor on fire, frost freezes a troll, and red tiles show where the next blow will land."></picture></td>
    <td width="33%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="media/clip-box-still.webp"><img src="media/clip-box.webp" alt="A celestial loot box shakes on a pedestal, opens in a burst of light, and gives up a frying pan, a war hammer, coins, a scroll, a potion, and a book, while the Floor's stone face watches."></picture></td>
  </tr>
  <tr>
    <td align="center"><em>One button explores by itself</em></td>
    <td align="center"><em>Spells land where you point</em></td>
    <td align="center"><em>Good deeds earn boxes. So do bad ones</em></td>
  </tr>
</table>

The whole game is one HTML file. There is no engine in it, no library, no image, no sound file, and no font file: every creature, hat, spell, note, and letter is worked out by code when the page opens. Even the pictures on this page were taken by the game itself.

## Contents

- [What it is](#what-it-is)
- [Your first ten minutes](#your-first-ten-minutes)
- [How a turn works](#how-a-turn-works)
- [Who you are](#who-you-are)
- [Getting better](#getting-better)
- [The fifteen floors](#the-fifteen-floors)
- [Monsters and bosses](#monsters-and-bosses)
- [Company](#company)
- [Loot](#loot)
- [Guilds, clubs, and jobs](#guilds-clubs-and-jobs)
- [Quests](#quests)
- [A room of your own](#a-room-of-your-own)
- [When you fall](#when-you-fall)
- [Controls and settings](#controls-and-settings)
- [Saving and privacy](#saving-and-privacy)
- [How it is built](#how-it-is-built)
- [Build and run it locally](#build-and-run-it-locally)
- [Tests](#tests)
- [Adding to the game](#adding-to-the-game)
- [Credits and legal](#credits-and-legal)

## What it is

Under Damp Lane there are fifteen floors, and all of them belong to **The Floor**. She is your host. People have walked on her for nine hundred years, and she has opinions about feet. She talks to you while you play, hands you a box whenever you do something remarkable (or remarkably foolish), and would like a few things put right down there. At the very bottom waits her brother, **The Ceiling**, who has always looked down on everybody.

You make a hero, take the stairs, and find out how low things can go.

| In numbers | |
|---|---|
| **Down** | 15 floors, each with its own look, music, creatures, story, and boss. Below them lies the Basement, which does not end |
| **You** | 12 races, 13 classes with 2 specializations each, 50 levels, 27 skills, 327 abilities, 42 perks |
| **Them** | 119 creatures, 60 neighborhood bosses, 15 city bosses |
| **Company** | 18 pets, and 14 people who come along if you help them first |
| **Gear** | 111 kinds in six levels from common to celestial, 193 named pieces, 12 sets, 15 masterworks |
| **Things** | 81 potions, 51 scrolls, 41 bombs, 47 dishes, 28 gadgets, 128 spell books |
| **Home** | A room that grows, 7 crafting tables with 274 recipes, 3 extra rooms, 44 pieces of furniture |
| **Reasons for a box** | 231 achievements, 8 dares on every floor, stories, jobs, and bosses |

## Your first ten minutes

1. **Make a hero.** Pick a class, a race, a face, and a name, or press *Surprise me* until somebody looks right. On the last page you choose how rough it should be.
2. **Press the big button.** It says *Explore*. The hero walks ahead alone, fills in the map, picks up what lies around, tries the doors, and stops when something happens.
3. **Hit something.** When somebody is near, the same button says *Attack*.
4. **Wear the better hat.** A green arrow marks gear that is stronger than what you are wearing. One number, your strength, adds everything up, so you always know.
5. **Open a box.** The first achievements come quickly, and every one of them brings a loot box.
6. **Find an inn.** Nothing can follow you in. There is somebody to buy from, work on the board, and a door that leads to a room of your own, with a bed and a workbench.
7. **Look at the sign under the small map.** It says how far you are with what The Floor wants from you. Tap it, and a card explains the steps, says where to go, and offers to lead you there.
8. **Go down.** Every floor has four neighborhoods with a boss in each, and every boss carries a seal. Two seals open the city gate on the first five floors, three from the sixth floor on. Behind the gate stands the city boss, and behind the city boss are the stairs.

<p align="center">
  <img src="media/phone-title.webp" width="24%" alt="The title page: the logo over a wizard sitting by a red carpet, with the buttons Continue, New hero, Heroes, Settings, and How to play.">
  <img src="media/phone-maker.webp" width="24%" alt="Making a hero: a large figure at the top and a grid of classes, from fighter to janitor.">
  <img src="media/phone-walk.webp" width="24%" alt="Floor 2, the Damp: the hero stands between a pond, a slime, a bat, and a walking mushroom. The big button says Attack.">
  <img src="media/phone-boss.webp" width="24%" alt="The boss King Croak, a giant toad with a crown. Several tiles glow red where his next attack will land.">
</p>

## How a turn works

<img align="right" src="media/phone-slots.webp" width="24%" alt="Choosing what is on a slot: the six slots at the top, then the spell Meteor with its damage, mana, and reach in full, then a list of all abilities with one line about each, and a gold button that says Put it on button 3.">

**Nothing happens while you think.** You act, then everybody else acts. Time runs in hundredths of a turn underneath, so a quick rogue really does get more done than a troll in heavy boots.

**The big button does the sensible thing.** Depending on where you are, it says *Explore*, *Attack*, *Rest*, *Open*, *To the gate*, *Stairs*, or *Leave*. You can finish most of a floor with it, and you can ignore it completely: tap the floor to walk there, tap somebody to hit them. *Explore* tries every locked door once and comes back when you have the key. It walks past inns, halls, and clubs, because going in there is up to you.

**Six slots hold what you use most:** abilities, spells, potions, bombs. Tap one, then tap where it should go: somebody, a spot, or yourself. Tap it twice and it picks a target. Whatever burns, freezes, or sticks to the ground shows you first where it will land, and your own fire and gas never hurt you or your friends.

**Hold a slot to choose what is on it.** The list says what everything does. Tap one thing after the other and read; nothing changes until you press the gold button.

**Red tiles are a promise.** Every big attack is announced a turn ahead. Step off and it hits the floor. She will mention it.

**Hold a finger on anything** to find out what it is, what it can do, and how the fight would go: *Easy*, *Fair*, *Tough*, or *Deadly*.

## Who you are

<p align="center"><img src="media/races.webp" width="100%" alt="The twelve races side by side: Human, Dwarf, Elf, Goblin, Orc, Skeleton, Capling, Ratling, Catling, Gargoyle, Skink, and Gel."></p>

| Race | In a few words | Good for |
|---|---|---|
| **Human** | Good at nothing in particular, which leaves room | More experience, one extra perk |
| **Dwarf** | Close to the ground. The Floor approves | Health and armor |
| **Elf** | Sees far, forgives slowly | Mana, sight, aim |
| **Goblin** | Finds coins. Mostly in other people's pockets | Coins, cheaper shops, sneaking |
| **Orc** | Opens doors. All doors, once | Hitting things up close |
| **Skeleton** | Has been down here before | Cannot be poisoned, gets back up once a floor |
| **Capling** | A mushroom with plans | Healing fast, nature spells. Keep away from fire |
| **Ratling** | Carries everything. Always | A bigger bag, finding hidden things |
| **Catling** | Lands on its feet. Pushes things off tables | Critical hits, dodging |
| **Gargoyle** | Used to be part of the building | Armor, and patience |
| **Skink** | If something falls off, it grows back | Healing fastest of all |
| **Gel** | Technically a spill | Soft against blows, enjoys a meal for longer |

<p align="center"><img src="media/classes.webp" width="100%" alt="The thirteen classes side by side, each in its own clothes: Fighter, Berserker, Rogue, Ranger, Wizard, Cleric, Necromancer, Beastmaster, Monk, Tinkerer, Bard, Janitor, and Cook."></p>

| Class | In a few words | Learns by itself | At level 10 |
|---|---|---|---|
| **Fighter** | A shield in front, a sword behind it, and a person somewhere in between | Shield Bash, Cleave, Come Here, Whirlwind, Rally | Guardian or Duelist |
| **Berserker** | Has an axe and an opinion. The axe goes first | Big Chop, Rage, Leap, Howl, Red Mist | Reaver or Juggernaut |
| **Rogue** | Was never here. Your purse was also never here | Backstab, Vanish, Envenom, Shadow Step, Fan of Knives | Assassin or Trickster |
| **Ranger** | Settles arguments from over there | Aimed Shot, Tumble, Volley, Snare, Long Arrow | Sniper or Warden |
| **Wizard** | Reads too much. Things catch fire | Fire Bolt, Frost Nova, Blink, Chain Lightning, Meteor | Pyromancer or Stormcaller |
| **Cleric** | Kind, patient, and holding a mace | Smite, Mend, Blessing, Sanctuary, Begone | Templar or Saint |
| **Necromancer** | Good with people. Afterwards | Drain Life, Raise Dead, Hex, Bone Spear, Plague | Bone Lord or Lich |
| **Beastmaster** | Begins with a pet. Ends with several | Sic 'em, Good Boy, Entangle, Call of the Wild, Pack Hunt | Pack Leader or Shaman |
| **Monk** | Owns nothing. Hits you with it | Flurry, Open Palm, Dash, Inner Calm, Crane Stance | Iron Fist or Brew Master |
| **Tinkerer** | It was working yesterday | Pocket Bomb, Little Helper, Grease, Shock Wire, Rocket Boots | Bombardier or Machinist |
| **Bard** | The lute is also a weapon. Ask the last audience | Wrong Note, Marching Song, Lullaby, Loud Solo, Encore | Skald or Jester |
| **Janitor** | The Floor's favorite. Finally, somebody who cares | Wet Floor, Clean Sweep, Bleach, Caution Sign, Trash Day | Plumber or Custodian |
| **Cook** | Everything down here is an ingredient | Frying Pan, Hot Soup, Flambé, Season, Julienne | Butcher or Gourmet |

Nobody is locked out of anything. A janitor who reads the right books can throw meteors, and a wizard may carry a very large hammer.

## Getting better

There are four ways up, and they all show in one number.

- **Levels**, to 50. Each one brings two points for your attributes (Strength, Agility, Toughness, Wits, Charm) and one skill point. Every fifth level offers three perks, and you keep one of them forever. At level 10 you choose a specialization.
- **Skills**, 27 of them, from Blades and Archery to Haggling and Cooking. They grow because you use them.
- **Abilities**, 327 of them. Some come with your race and class, some from spell books, guild lessons, and gear. They grow by use, with skill points, and by study, up to level 15.
- **Things.** Gear, enchantments, and what you build at home.

**Strength** adds all of it up. A new hero has about 1,000. A hero who is ready for The Ceiling has more than a million. Everybody you meet is measured in the same number, so *Tough* means tough for you, today.

<p align="center">
  <img src="media/phone-level.webp" width="24%" alt="A level-up: pick one of three perks, One More Thing, Money Talks, or Thick Skin.">
  <img src="media/phone-abilities.webp" width="24%" alt="The list of abilities, each with its level, what it does in plain numbers, and how far it is from the next level.">
  <img src="media/phone-gear.webp" width="24%" alt="The bag: the hero in the middle, eleven places for gear around them, the strength number, and a grid of finds colored by level.">
  <img src="media/phone-map.webp" width="24%" alt="The map of floor 9, the Conservatory, with its neighborhoods, inns, shrines, the city gate, and a question mark wherever something for the quest is waiting.">
</p>

## The fifteen floors

<p align="center"><img src="media/floors.webp" width="100%" alt="All fifteen floors in small pictures, from the cheese cellars and mossy caves down to the carnival, the desert, the crystal mine, the clockworks, and the purple hall under everything."></p>

| | Floor | It says at the door | Some of the neighbors | In charge |
|---|---|---|---|---|
| 1 | **The Cellars** | Smells of cheese and unpaid bills | Goblins, kobolds, barrel crabs | King Cork |
| 2 | **The Damp** | Everything here grows, including the mildew | Sporelings, moles, puffcaps | Grandmother Morel |
| 3 | **The Crypts** | Quiet neighbors, mostly | Bone archers, banshees, helping hands | The Late Lord Percival |
| 4 | **The Drains** | Where it all goes | Toadfolk, jelly cubes, drain crocs | King Croak |
| 5 | **The Webbery** | Everything is connected, and sticky | Silk witches, cocoons, dust moths | Queen Loom |
| 6 | **The Forge** | Hot, loud, understaffed | Imps, coal hounds, slag golems | Foreman Slag |
| 7 | **The Stacks** | Silence is enforced | Biting books, librarians, paper knights | The Overdue |
| 8 | **The Cold Larder** | Best before the last king | Yetis, larder wolves, angry hams | The Head Chef |
| 9 | **The Conservatory** | Please do not feed the flowers. They have eaten | Snappers, dryads, hedge hounds | The Gardener's Regret |
| 10 | **The Carnival** | You have already bought a ticket | Jesters, balloons, funhouse mirrors | The Ringmaster |
| 11 | **The Sands** | Gets everywhere. Is everywhere | Mummies, jackal guards, dust djinns | Pharaoh Nuff the First |
| 12 | **The Glittering Deep** | Look, do not lick | Crystal golems, trolls, miner ghosts | The Motherlode |
| 13 | **The Clockworks** | You are late | Tin soldiers, walking boilers, cuckoos | The Grand Regulator |
| 14 | **The Manor** | Guests are kindly asked to stay | Vampires, ghost maids, family portraits | Countess Overbite |
| 15 | **Under Everything** | The bottom. He has it upside down | Minotaurs, floating eyes, falling plaster | The Ceiling |

Every floor is put together fresh for every hero, from about 60 by 60 tiles at the top to 86 by 86 at the bottom. Each holds three inns, a shrine, a fountain, a vault, somebody in a cell, traps, plenty of things to smash, and a story in several steps. Most have guild halls or a club as well, and hidden rooms, an arena, or a sphinx with a question. Every door leads somewhere, and whatever a floor holds can be walked up to. The Cellars have a leak. It is a barrel, and he is wearing a crown.

After floor 15 the stairs go on. That is the Basement. Nobody has found the end of it, because there is none.

## Monsters and bosses

<p align="center"><img src="media/monsters.webp" width="100%" alt="A wall of small portraits of the creatures of all floors: rats, goblins, slimes, skeletons, spiders, books with teeth, yetis, flowers, clowns, mummies, golems, vampires, and many more."></p>

They think a little. Archers keep their distance, cowards run off and come back with friends, mimics wait until you want what is inside, and healers stand behind the others. Every one of them goes into your book of creatures, with a remark.

There are five ranks of trouble:

1. **Block bosses** wander around with a gang.
2. **Neighborhood bosses** stay at home. There are 60, four to a floor: The Puddle Formerly Known as Dennis ("He used to be in insurance"), The Christmas Ham ("Best before 1911"), Burnt Toast, Tick-Tock Tabitha.
3. **City bosses** guard the stairs.
4. **Kingdom bosses** are what floors 5 and 10 have instead.
5. One **Underworld boss**. He is looking down on you as you read this.

<p align="center"><img src="media/bosses.webp" width="100%" alt="The fifteen city bosses with their names, from King Cork, a barrel with a crown, to The Ceiling, a slab of stone with hands and a disapproving face."></p>

Bosses with a room of their own never come looking for you, and *Explore* walks around the rooms of those who would be too much for you, as long as there is anything else to see. Stepping in is always your decision.

<p align="center"><img src="media/hoodbosses.webp" width="100%" alt="Portraits of the sixty neighborhood bosses, many of them wearing hats."></p>

## Company

<p align="center"><img src="media/pets.webp" width="100%" alt="The eighteen pets with their names, among them a hen, a pet slime, a barrel crab, a chestling with teeth, a ghost puppy, a brass owl, and a small dragon called Drakelet."></p>

**Pets** hatch from eggs, or you tame them: offer a treat to an animal that is badly hurt. An egg goes into a nest in your own room, and every innkeeper sells one. They get fond of you, learn three tricks, and grow from small to grown to enormous. The goose is not for beginners.

<p align="center"><img src="media/friends.webp" width="100%" alt="The fourteen friends with their names, from Pim the goblin squire to Vesna the vampire."></p>

**Friends** are people with a problem. Help them with it, and up to two of them walk with you, wear the gear you give them, and fight as they see fit. Among them are Pim, a squire whose knight has left; Marguerite, an orc soprano; Hester Quarto, a librarian who throws the spells she was never allowed to try; Ugo, a yeti and pastry chef; and Vesna, a vampire who faints at the sight of blood.

## Loot

<p align="center"><img src="media/boxes.webp" width="100%" alt="The six loot boxes in a row: a plain wooden crate, a bronze chest, a silver chest, a red and gold chest, a crystal platinum chest, and a midnight blue celestial chest with stars."></p>

Everything comes in six levels: **common, bronze, silver, gold, platinum, celestial**. Boxes, gear, potions, bombs, books, furniture, all of it. The Floor hands out boxes for achievements, bosses leave them behind, and guilds pay with them. They open one by one on a pedestal, and *Open all at once* is there for people with somewhere to be.

Loot boxes are only ever earned by playing. No real money exists anywhere in this game.

<p align="center"><img src="media/goods.webp" width="100%" alt="A wall of 479 small pictures of things: potions, scrolls, bombs, gadgets, dishes, materials, furniture, eggs, and spell books, colored by level."></p>

Some of what is on that wall:

- **Potion of Hovering.** Three inches. The Floor misses you.
- **Strongly Worded Letter.** Everybody in sight feels smaller. It closes with "Regards."
- **Snake in a Can.** It says "nuts." It is not nuts.
- **Shrink Ray.** It says "not for household use." Whose household?
- **Weather, to Go.** One small cloud. It likes you. It does not like anybody else.
- **Breakfast of Legends.** The most important meal of the day. Of any day, so far.
- **The Machine.** One button. It does everything, to everybody.

<p align="center"><img src="media/gear.webp" width="100%" alt="A wall of the 193 named pieces of gear on gold tiles, and the 15 masterworks on purple ones."></p>

**Gear** goes into eleven places: one hand, the other hand, head, body, gloves, feet, back, neck, two rings, and a charm. Any piece can carry several of 75 kinds of magic, 193 pieces have a name and a history, and 12 sets are stronger when worn together. (One of the sets is pajamas.) The best things in the game are not found. They are made, late, at a celestial table, out of what kings leave behind.

**One button puts on the best you have,** and green arrows show what that would be. Lock the pieces you are fond of: a locked piece stays on, whatever turns up, and a locked piece in the bag is never sold or taken apart.

<p align="center">
  <img src="media/phone-card.webp" width="24%" alt="The card of a sword called The Last Word: celestial, one of a kind, its damage, six kinds of magic, and an ability of its own called Final Notice.">
  <img src="media/phone-things.webp" width="24%" alt="The bag of things, sorted into potions and scrolls, each with a number.">
  <img src="media/phone-box.webp" width="24%" alt="Nine unopened loot boxes from celestial to bronze, with a button that says Open all 9.">
  <img src="media/phone-feats.webp" width="24%" alt="The list of achievements, each with a progress bar and the box it brings.">
</p>

## Guilds, clubs, and jobs

Seven guilds keep halls on the floors. Join any of them, or all of them. They pay for jobs, teach lessons, train skills, and give you a badge that does something useful. Each has five ranks.

| Guild | On the sign | From | To |
|---|---|---|---|
| **The Blunt Society** | For people who solve things with their arms | Dent | Final Argument |
| **The Quiet Hands** | You did not see this sign | Shadow of a Doubt | Never Here |
| **The College of Small Fires** | Founded 1207. Refounded 1208, 1211 and last Tuesday | Spark | Large Fire |
| **The Last Rites Committee** | We meet every Thursday, and whenever necessary | Tea Pourer | Good Death |
| **The Loose Leash** | No bad pets. Some bad fences | Bowl Filler | Alpha, Reluctantly |
| **The Bitter Cup** | Brewers, cooks, and one man who is just thirsty | Cork | First Sip |
| **The Ledger** | Everything has a price. This sentence was two coins | Small Change | The Bank |

Three clubs are harder to get into: **The Velvet Bat** on floor 4 (150 coins at the door), **The Gilded Rat** on floor 8 (600), and **The Bottom Drawer** on floor 12 (2,000). Behind each bouncer there is music, a bar, a wheel of fortune, and a market with things that no inn sells.

<p align="center">
  <img src="media/phone-guild.webp" width="24%" alt="Professor Emeritus Singe of the College of Small Fires, a small wizard, with the buttons Jobs, Wear this badge, Teach me something, and Train a skill.">
  <img src="media/phone-friend.webp" width="24%" alt="Pim, a goblin squire in a red hat, offers to come along.">
  <img src="media/phone-club.webp" width="24%" alt="The Gilded Rat: a golden dance floor with rats dancing and a bar at the back.">
  <img src="media/phone-shop.webp" width="24%" alt="A market stall called Pointy Things, where a goblin sells weapons for coins.">
</p>

## Quests

Somebody always wants something. Every floor has a **story** in several steps. The boards in inns and guild halls have **jobs**: beat six ghosts, find a lost music box, ring the bell of the arena and live. **Friends** sit in cells, or want a favor first. And every floor has eight **dares**, for people who like it harder.

The sign under the small map counts along with what you are working on. Behind it is a card: what has to happen, step by step, where that is, and how it is done. *Lead me there* puts a trail on the floor, and the big button follows it, stop by stop, through the inn and your own room if the way goes to another floor. A golden arrow floats over everybody and everything that counts.

**Every quest can be finished.** If somebody wants six ghosts and you have already beaten all of them, more ghosts move in.

<p align="center">
  <img src="media/phone-quest.webp" width="24%" alt="The card of a quest called Seating Plan: open 4 coffins, 1 of 4 done, Shovel Row, to the south, and the button Lead me there.">
  <img src="media/phone-lead.webp" width="24%" alt="Being led: golden arrows on the floor of the Crypts lead to a closed coffin with another arrow above it. The big button says Follow.">
</p>

## A room of your own

<p align="center"><img src="media/house.webp" width="100%" alt="The finished home from above: a large room with seven glowing crafting tables along the wall, a rug, a piano, and plants, and three more rooms behind it with a shower, a kitchen, and a training floor."></p>

Every inn has a door that leads home, and the door at home leads back to every inn, hall, and club you have found. It starts as a small room with a bed and a workbench. What it becomes costs money.

**Tables.** Seven of them, each with five upgrades from bronze to celestial. A better table knows better recipes, and there are 274 of those.

| Table | Coins | What it makes |
|---|---:|---|
| **Workbench** | yours from the start | Improves gear, makes gear, takes gear apart, and one day makes a masterwork |
| **Stove** | 1,000 | Meals that keep you strong for a long while |
| **Potion Table** | 1,800 | Potions, and elixirs that last forever |
| **Writing Desk** | 2,400 | Scrolls and spell books, and time to study |
| **Enchanting Table** | 3,200 | More magic on what you wear, or different magic |
| **Sapper's Table** | 4,500 | Bombs. All of them |
| **Engineer's Table** | 6,500 | Gadgets, and parts that are fitted into your outfit |

<p align="center">
  <img src="media/phone-tables.webp" width="24%" alt="The page for buying tables, from a workbench at level 4 of 5 to an engineer's table for 6,500 coins.">
  <img src="media/phone-potion.webp" width="24%" alt="The potion table with four recipes, what each one needs, and buttons to brew one or ten.">
</p>

**Rooms.** The wall can come down in three directions. The **Bathroom** (12,000 coins) has a shower that leaves you squeaky clean, the **Kitchen** (20,000) has an icebox that fills up again, and the **Training Room** (35,000) has a heavy bag and a coach. Each has three levels, and each makes you stronger when you leave the house. They are expensive on purpose.

**Furniture.** 44 pieces, among them a piano, a fish tank, a slightly used throne, a statue of you, and a potted plant that bites. Tap *Furnish* and choose one: it floats in the room and shows where it would stand. *Turn* gives it a quarter turn, as often as you like, and a tap on the floor puts it there. Whatever stands in the room already can be picked up again, moved, turned, or stored.

<p align="center">
  <img src="media/phone-home.webp" width="24%" alt="The hero's room on a phone: crafting tables along the wall, a rug, a piano, shelves, and a pet beside the hero.">
  <img src="media/phone-furnish.webp" width="24%" alt="Furnishing: a piano, turned to the left, floats above the place where it would stand. Below it are the other pieces, a button to turn it, and Put it here.">
  <img src="media/phone-kitchen.webp" width="24%" alt="The kitchen: a checkered floor, a long stove with pots, a set table, and a rack of ingredients.">
</p>

## When you fall

You wake up at the inn with everything except some of your coins, and the boss who did it is a little weaker the next time, because The Floor has had a word.

| You choose | What it means |
|---|---|
| **Friendly** | More health for you, softer blows. For the story |
| **Fair** | The way The Floor likes it |
| **Fierce** | They hit harder. The finds are better |
| **One life** | A switch, for any of the three. If you fall, that was it |

Whatever you choose, no single blow takes more than half of your full health on Friendly, 70 percent on Fair, and 90 percent on Fierce. There is always a next move.

## Controls and settings

| | Phone | Computer |
|---|---|---|
| Walk | Tap the floor | Click the floor, arrow keys, or WASD |
| Attack | Tap somebody | Click somebody |
| Do the sensible thing | The big button | Space |
| Abilities and potions | The six slots | 1 to 6 |
| Change what is on a slot | Hold it | Hold the mouse button on it |
| What is that? | Hold a finger on it | Hold the mouse button on it |
| Look around | Drag with one finger, zoom with two | Drag, and scroll to zoom |
| Turn furniture | The button *Turn* | R, or the right mouse button |
| Rest, wait a turn | The button beside the big one | R, X |
| Bag, hero, map | The buttons at the bottom | B, C, M |
| What was I doing? | The sign under the small map | Q |
| Everything there is to do | *To do*, next to the map | J |

The picture stays where you put it until your hero walks out of it.

Under *Settings* you can turn sound and music off, speed the animations up, let The Floor keep her remarks to herself, and switch on **Calm picture**, which takes out the shaking and most of the flashing. Please use it if bright flashes trouble you.

## Saving and privacy

Everything is saved by itself, all the time, for up to eight heroes. Close the page in the middle of a fight and the fight waits.

Heroes live in your browser, on your device, and nowhere else. The game has no server and no account, sets no cookies, counts nobody, and makes no network requests after the page has loaded. That has two consequences:

- Heroes do not follow you to another device, and clearing the site's data removes them.
- Safari may clear what a web page has saved if you use the browser for a week without coming back to that page. On an iPhone or iPad, *Share → Add to Home Screen* gives the game a place of its own that keeps its own count. Heroes do not move between Safari and that place, so do it before you start.

The details are on the page with [terms and privacy](https://michaellomuscio.github.io/lower-thy-expectations/terms.html).

## How it is built

About 1.8 MB of plain JavaScript in 76 files, which `build.js` joins into one page. No packages are needed to build or to play it.

```mermaid
flowchart LR
  finger["finger or key"] --> play["62 play<br>what did they mean?"]
  play -- order --> act
  subgraph rules["Rules: files 00 to 29. No page, no clock, no Math.random"]
    act["act(G, order)"] --> state[("G<br>the whole game<br>as plain data")]
    act --> events["a list of events"]
  end
  events --> show["52 show<br>acts them out"]
  show --> view["51 view, 30 gl<br>the picture"]
  show --> sound["56 audio, 57 music"]
  state --> pages["60 to 68<br>bag, hero, map, town"]
  state --> save["69 save<br>browser storage"]
```

**Rules and picture never mix.** Everything numbered under 30 is pure rules. They know nothing about a page, never ask for the time, and take every bit of chance from one seeded die that is saved with the game. An order goes in (`act(G, { k: 'go', x, y })`), the state changes, and a list of events comes out. The picture plays that list like a small scene. This is why robots can play the whole game in Node, hundreds of turns a second, without ever seeing it.

**The pixel art is 3D.** Every creature is modeled in code out of balls, boxes, rods, and lathed shapes. The scene is drawn very small into a few hidden pictures (color and glow, direction and owner, depth), lit there in steps the way old pixel art was shaded, given outlines, and only then enlarged. So things can turn, cast shadows, and light each other up, and still look drawn dot by dot. The small pictures in the bag come out of the same renderer.

**The lettering** is set dot by dot in `32-font.js`. From those dots the page builds two real fonts in memory when it opens, along with the letters inside the picture and the big title made of blocks.

**The sound** is worked out number by number. There is a strip of silence, and code paints plucks, hisses, bells, and vowels onto it. The music is written as text (`D4:3` is a D, three steps long), every floor has its own tune, and parts join in when things get busy.

**Floors** are built from rooms, corridors, and caves, cut into neighborhoods, and then checked: everything has to be reachable, and no boss may stand on the only way to anything else.

| Files | What is in them |
|---|---|
| `src/00` to `02` | Small helpers, everything a number can be changed by, states and what lies on the ground |
| `src/03` to `09` | Races, classes, skills, abilities, perks, gear, goods, tables, and recipes |
| `src/10` to `18` | Monsters, bosses, pets, friends, floors, guilds, quests, achievements, words |
| `src/20` to `29` | The rules: map, turns, fighting, minds, loot, the hero, town, home, quests and how to finish them, saving, finding the way |
| `src/30` to `55` | The picture: renderer, modeling, font, all the models, the scene, effects, the loot room |
| `src/56` and `57` | Sound and music |
| `src/60` to `70` | The page: buttons, bag, hero, town, home, map, saving, start |
| `docs/` | The page you can play, as GitHub Pages serves it. The build writes it |
| `test/`, `tools/` | Tests and robots; the tools that take the pictures on this page |

[SPEC.md](SPEC.md) goes deeper: the promises the game makes to its player, how the balance was found, and what to look out for.

## Build and run it locally

You need [Node.js](https://nodejs.org/) (it was built with version 24) and nothing else.

```sh
git clone https://github.com/michaellomuscio/lower-thy-expectations.git
cd lower-thy-expectations
node build.js
```

Then open `docs/index.html` in a browser. There is no server to start. A good build ends with a line like this, and anything else means that the old page is still in place:

```
dist/index.html 1758 KB, 76 files
```

The build writes three things: `docs/` (the page for the web), `dist/index.html` (the same game without the legal line and the preview card), and `dist/sim.cjs` (the rules alone, for Node).

```js
// a whole game without a picture
const S = require('./dist/sim.cjs');
const G = S.newGame({ n: 'Hazel', race: 'catling', cls: 'janitor', look: {}, seed: 7, hard: 1 });
S.arrive(G, 1, 'down');
console.log(S.act(G, { k: 'wait' })); // what happened, as a list
```

## Tests

The rules are tested by robots who play them. After a build, nothing else is needed for these:

```sh
npm test                               # all of the rules, about two minutes
node test/bot.cjs wizard 15 1          # a robot plays a wizard through all fifteen floors
node test/walks.cjs 1 15 3             # can every floor be explored to the end with one button?
node test/ways.cjs 60                  # is a boss ever the only way to anything?
node test/stuck.cjs                    # can anybody be locked in?
node test/doors.cjs new 1 16 3         # does every door open, lead somewhere, and let you out again? (also: older, explore, inside)
node test/every.cjs goods              # uses every single thing once (also: spells, make)
node test/home.cjs                     # prices, rooms, tables, and whether money can be made in a circle
node test/lock.cjs                     # does a locked piece stay on, whatever lies in the bag?
node test/quests.cjs story 1 15 1      # can every quest be finished by somebody who knows only its card? (also: jobs, pals, odd)
```

The page is tested in a hidden browser with real touches:

```sh
npm install
npx playwright-core install chromium-headless-shell   # or CHROME=/path/to/chrome
npm run test:page                      # the main page tests, two at a time
node test/touch.mjs                    # taps, holds, drags, and pinches
node test/pick.mjs                     # the six slots: read about everything, choose one thing
node test/turn.mjs                     # furniture: turned, put down, moved, and turned again
node test/doors.mjs                    # Explore at locked doors, and a nest from the innkeeper
PART=tables node test/tables.mjs       # buys, upgrades, and uses every table (also: PART=rooms)
node test/words.mjs                    # opens thousands of windows and looks for broken text
node test/iphone.mjs                   # the same with the fingers of a simulated iPhone (a Mac with Xcode and XcodeGen)
PAGE=docs/index.html node test/hand.mjs   # any page test on the web version
```

`test/zoo.mjs`, `test/house.mjs`, and `test/page.mjs` take pictures instead of making claims. `node tools/pictures.mjs` makes every picture on this page (it needs Python with Pillow).

## Adding to the game

Most of the dungeon is data. A new creature is a line of rules, a line of modeling, and a word on the floor where it lives:

<p align="center"><img src="media/pudding.webp" width="70%" alt="The example creature, a small caramel pudding with cream and a cherry, next to a green slime."></p>

```js
// src/10-mons.js: hp and d are compared with an ordinary monster of its level
pudding: { n: 'Runaway Pudding', hp: 1.2, d: 0.8, kind: 'goo', ai: 'melee', g: [1, 3], w: 6, drop: 'i_slime', tx: 'Dessert. It would like to be left alone.' },

// src/47-beasts3d.js: a slime in caramel, with cream and a cherry
pudding: blobM({ c: '#8a4a22+', more(g) { g.ball('#fff2d0', 0, 0.4, 0, 0.1).ball('#e03a4a+', 0, 0.52, 0, 0.05); } }),

// src/14-floors.js: it lives in the Damp
mon: ['pudding', 'sporel', 'slug', …
```

`node build.js && node test/zoo.mjs pudding pudding` takes its picture. Everything else is a single line:

```js
// src/08-goods-more.js: a potion that heals a fifth of your health
p_soup: { n: 'Cold Soup', c: 'potion', t: 0, v: 10, w: 5, col: '#c86a3a', use: { hp: 0.2 }, tx: 'Somebody forgot it. You found it.' },

// src/06-perks.js: a perk
soft: { n: 'Soft Landing', i: 'heart', tx: 'You fall well.', m: { hpp: 8, dodge: 3 } },

// src/17-feats.js: an achievement for forty showers, with a silver lunch box
S('showers', [[40, 'Waterfront Property', 'Forty showers. I have a tide.', 2, 'food']]);
```

The comment at the top of each file explains its fields. Three rules keep the whole thing honest:

- All files share one scope. Names at the start of a line have to be unique, and the build tells you if one is not.
- In files under 30, chance comes from `G.dice` and nowhere else. Otherwise the robots cannot repeat what they found.
- Run the tests after changing numbers. `test/early.cjs` and `test/sum.cjs` show whether the first and the last floors are still fair.

## Credits and legal

Lower Thy Expectations is a product of Lomuscio Labs LLC. © 2026 Lomuscio Labs LLC. All rights reserved.

You are welcome to play the game, share links to it, and read the source. Please ask before you copy it, host it somewhere else, or sell it. The full text is on the page with [terms and privacy](https://michaellomuscio.github.io/lower-thy-expectations/terms.html).

Every person, creature, and place in the game is made up. Something is broken, or somebody got stuck? [Open an issue](https://github.com/michaellomuscio/lower-thy-expectations/issues). The Floor reads all of them. She has nowhere else to be.
