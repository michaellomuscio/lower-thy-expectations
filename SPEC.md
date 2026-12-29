# Lower Thy Expectations: design notes

What the game promises its player, and how the code keeps those promises. [README.md](README.md) is the place to start. This file is for whoever changes something.

## The world

Under Damp Lane there are fifteen floors. The host is **The Floor**. People have walked on her for nine hundred years and she has opinions about feet. Dry, warm, nosy. At the very bottom waits her brother, **The Ceiling**, who has always looked down on everybody. He is the last boss.

Ranks of bosses: block boss (wanders with a gang), neighborhood boss (four on every floor, each in a neighborhood of its own), city boss (guards the way down), kingdom boss (floors 5 and 10), underworld boss (floor 15). The city gate opens when enough neighborhood seals are in it: two on the first five floors, three from the sixth on.

## How it plays

- **Turns.** The hero acts, then everybody else. Time runs in hundredths of a turn, so quick and slow things differ. Big attacks are announced: the tiles turn red and there is always time to step off.
- **One big button.** It means whatever is sensible at the moment: Attack, Explore, Rest, Open, To the gate, City boss, Stairs, Leave, Get me out. While the hero walks alone it says Stop. It acts when the finger comes down, and one press counts once (`fing9`: some browsers send a click with no count afterwards). Tap the floor to walk, tap a foe to attack, hold a finger on something to ask what it is.
- **Six slots** for abilities, spells and whatever in the bag can be used. Hold one (or tap an empty one, or one of the six on the page of the abilities) and the picker opens (`Slots.open`): the six on top with the one that is meant marked, then everything about the thing that was tapped last, then all there is, by kind, one line each with a name and what it does. **A tap only shows.** Nothing changes before the button at the bottom says so ("Put it on button 3"); two things that are both on a slot trade places. Tapping does not move the list, and only the list scrolls. `Slots.put` is the way round from a card: the six by name, a tap decides (`test/pick.mjs`).
- **Locked gear stays where it is.** Worn: "Wear the best" leaves it on, and nothing that needs the other hand pushes it out (`heldBy`). In the bag: nobody sells it, takes it apart or gives it away. Green arrows, the gold button and what is said about finds only promise what would really go on (`upBy`, `Gain.up`); a gray arrow means better, but that place is locked. By hand one may still swap it, after a question. What is better than a locked piece never counts as superfluous (`gainOf(…).top`, `test/lock.cjs`, `test/lock.mjs`).
- **Aiming.** Scrolls of Fire, Winter, Terms and Conditions and Bad News, everything thrown and about 25 abilities go to a spot up to 7 or 8 tiles away; a tap on oneself sets a scroll off around oneself. What stays on the ground and what is used up always shows first where it lands (`Play.use`, `ask`). Abilities called "around you" (Inferno, Frost Nova, Quake) stay around the hero. **Fire, gas and glue of the hero's side never hurt that side** (`zoneOn`), and the cards say so.
- **The picture** follows the hero until a finger moves it or somebody shows up outside of it. Then it stands still, whatever button is pressed, until the hero walks out of it (`Play.walked`). `view.look9` is the place it shows (null: it follows), `Play.mine` means moved by hand. Nobody who is fought is out of sight: `glance` moves the picture just far enough to hold the hero and the target, never while it was moved by hand. Red arrows at the edge show who is after the hero but out of the picture; the button with the crosshair leads back.
- **The bag** stays open while one reads, drinks, eats, improves (`Play.useHere`), and opens where one left it: tab and place in the list (`UI.kept`, pages with `keep: 1`, also the hero page). It closes only for what one has to see: a fight, things that are aimed, trips, maps. Every card has a way back at the bottom that stays in sight while the card scrolls (`UI.sheet` adds "Back" if there is no such button). Browsers press whatever is under a finger when it comes up, and Safari on a phone does so in earnest: so a window that opens under a finger, or the moment it goes, lies under glass until that is over (`UI.glass`), and a tap next to a card closes it when the finger is up, not before (`test/iphone.mjs`).
- **Places.** The floor holds only doors. Inns (safe rooms), guild halls, clubs and one's own room are small lit maps behind them. Every inn has a door home, and the door at home leads to every inn, hall and club found so far: that is the fast travel.
- **Growing.** Levels to 50 (about three for each floor), each with 2 attribute points and 1 skill point; every fifth level a perk (1 of 3); a specialization at level 10. Skills and abilities have levels of their own, by use, by points, by guild lessons and by books. One **strength** number for everything (a new hero is about 1,000), and foes are rated in the same number.
- **Company.** One active pet (eggs, taming with a treat), two friends freed from cells or met in inns, each with gear slots.
- **Knocked out** means: wake up at the inn, minus some coins. "One life" is a choice at the start. A boss that has won is a little weaker the next time (8 %, at most five times).
- **After floor 15** the stairs go on: the Basement, without an end.

## Quests

Four kinds of things are asked of a hero: the **story** of each floor (three or four steps), **jobs** from boards (12 kinds), **friends** who want to be found, freed or helped, and the **dares** of a floor. The first three are quests with a plan.

- **Every quest can be finished, always.** What has been promised is kept there by `tend` (27-way.js), which runs every 15 turns, after every kill that counts (`G.due`), on arrival and when a job is taken: too few creatures of the wanted kind, and more move in, out of sight and never on a doorstep (`newcomers`); too few chests or story things, and there are more; a lost thing or a boss that is missing comes back; a used arena bell can be rung until somebody has won. Boards only offer what is `doable`, and take down what no longer is. An old game is mended the same way when it is opened (`tendAll`, called by the page and not by `mend`, because opening a save may not change it).
- **Nothing solid stands on a doormat**: the tile in front of every door on a wall stays free, and so does the one before it (`mayBlock`, `sills`). `clearMat` tidies up in games that are already running.
- **Whoever opens a door can walk through it.** A room with a lock (`LOCKED` in 20-map.js: storeroom, iron key; vault, gold key; cell, a key of its own) has exactly one door, straight in its wall, free on both sides, and is never on the way to anything else. `shut` picks the place (`doorFor`: near, with as little digging as possible) and walls up every other opening. A wooden door that does not stand between two free tiles in a wall is floor (`plainDoors`). `openWays` clears a way to everything there is to open, to use or to take. `doorTrouble(M)` lists what is wrong with a floor, and a floor with anything on that list is not used.
- **Floors from before are mended once** (`mendDoors` in 27-way.js, remembered in `M.dr`), when a game is opened or a floor is entered. What has been unlocked stays open and leads into its room, wherever it was: the wall behind it goes. All other locks of that room go, too. Nobody who stands in a door ends up in a wall.
- **Explore and doors** (`exploreGoal`, `worthTry`): it tries every locked door it has seen once, goes on if it stays shut, and comes back as soon as the right key is in the bag. In a vault it walks up to the three things once and leaves the choice to the player (`t.saw`); a cage it opens. It walks past inns, halls, clubs, shrines and bells: those are decisions. A neighborhood stops it only the first time (`H.in`).
- **A nest for everybody who has none** (`hasNest`, `shopOf`): every innkeeper sells one, and so does whoever sells eggs or things for pets. It is called a nest everywhere.
- **One plan for everybody.** `planOf(G, q)` gives the steps in plain words, which one is next, how many are left, how it is done, where it is (neighborhood, direction, distance) and the targets, nearest first. `leadTo` gives the way there, as far as one knows it. The card, the lists, the map, the arrows, the trail and the test all read this one plan: never write such a sentence anywhere else.
- **On the screen**: a sign under the small map with the quest one is working on (`G.track`) and how far it is. A tap opens its card (`Way.card`): steps, place, way of doing it, reward, "Lead me there". While one is led (`G.lead`) the big button says Follow, a trail lies on the floor, and the sign is gold; whoever attacks stops it, as with Explore. Golden arrows float over everything that counts for any open quest, led or not. Hidden creatures get none, and a mimic looks like any other chest.
- **To another floor** it leads through the nearest inn and one's own room, and the list of doors shows which one.
- Bosses that would be a hard fight: it leads as far as one can see them and stops there. The card says so.
- Scenery may look like something one can open only if it stands open already (coffins and graves on floor 3).

## One's own room

- **Placing things** works from three sides: the button **Furnish** in the row at the bottom (only at home), "Place it" on the card of every piece of furniture, "Place it in my room" on that card in an inn. Then the piece floats in the room (`App.view.ghost`): **Turn** gives it a quarter turn, a tap on the floor puts it there at once, "Put it here" puts it where it floats, "Never mind" leaves it in the bag. A piece that already stands there is picked up with a tap and turns in place, or floats at the nearest place where it fits. "More room" and "Tables and rooms" are in the same bar.
- **Turned furniture**: `f.r` in `G.home.furn` counts quarter turns clockwise from above, 0 (looks toward us) is not written down. `f.x, f.y` stay the upper left corner, `furnTiles`/`furnSize` know which tiles it covers, the map's thing carries the same `r`, and `stand` in 51-view turns the model. Nothing but `Build.show()` may rebuild the room while furnishing: it keeps the picture where it is.
- **The house**: the main room starts at `M.at` = [ox, 16]; the north door (column `M.dx`) leads to a landing with three signs. Walking into a sign shows the price, buying it opens the wall: bathroom west, kitchen east, training room north. `furnFits` refuses whatever would cut off a door (`homeWay`), `moveIn` makes old homes fit (no piece may get lost: `test/home.cjs`).
- **Tables** (`TABLE` in 09-craft.js): Workbench (there from the start), Stove 1,000, Potion Table 1,800, Writing Desk 2,400, Enchanting Table 3,200, Sapper's Table 4,500, Engineer's Table 6,500 coins. Only bought, at Furnish → Tables and rooms. Each has five steps, bronze to celestial (about 1,200 / 3,500 / 9,000 / 22,000 / 50,000 coins and materials: gems from the third step on, cores from the fourth). A better table: new recipes, one more skill level, extras more often, a small bonus while it stands there.
- **Making things** (`RECIPE`, 274 of them): `[good, how many, needs, skill, table level, price growth]`. Pages "Ready | Missing | Not yet". The five best materials (Essence of Everything, Eternal Stock, Drop of the Last Word, Original Spark, Clockwork Heart) are made at platinum tables and are what celestial recipes and masterworks need.
- **Workbench**: improve (as far as the table allows), make new (the more goes in, the better the odds, shown out of a hundred), **15 masterworks** (celestial workbench, 60,000 coins, 3 crown splinters from city bosses, once each), take apart. **Enchanting**: a tier up, a level up, shuffle (from silver on one sees the result first), element, one more magic, wake it up. **Engineer**: a part for every place, which stays when the gear changes (`G.hero.rig`). **Desk**: study abilities.
- **Rooms** (`ROOM`, three levels): Bathroom 12,000 / 26,000 / 60,000 (shower = "clean", mirror, a toilet that hides something once a floor), Kitchen 20,000 / 44,000 / 100,000 (range, icebox that fills with every new floor, dinner table), Training Room 35,000 / 77,000 / 175,000 (heavy bag = "warm", a coach with 1 to 3 lessons a floor), plus materials. One button in bed does all of it: "Sleep, shower, train".
- **Levels of things**: common, bronze, silver, gold, platinum, celestial for goods too (`GOOD[k].t`): tile color, value, floor from which it is found. Celestial things are hardly ever found, they are made.
- **The collection** (Map → Things): what one has had, outlines of the rest, a tap says where it comes from (`G.know`, gear kinds as '@' + key, `G.uq`).

## Rules of kindness (keep them)

- The first rooms of floor 1 are quiet. Nobody waits in front of an inn's door.
- **Bosses wait at home.** Only the hero in person wakes one by stepping in; pets, friends and copies do not. Explore and every walk go around the room of a boss that would be a hard fight (`laterBoss`: stronger than 1.05 times the hero) while there is anything else to look at. The map builder never makes a boss's room the only way to anything (`test/ways.cjs`).
- Every floor can be explored to the end with the one button (`test/walks.cjs`), nobody can be locked in (`test/stuck.cjs`), and the hero never runs to and fro between two tiles (the robot reports `LOOP`).
- What lies on the ground must be seen for as long as it works.
- A scroll or a book is never used up for nothing: too far, nobody to aim at, an ability that is already as good as it gets.
- One blow never takes more than 50, 70 or 90 % of full health (Friendly, Fair, Fierce).
- Numbers are whole (`test/whole.cjs`).
- Pages and cards appear in place (only their opacity changes): what still moves under a finger swallows the tap. A list one works in keeps its order and its row heights (`P.ord` on the pages of the tables).
- Whatever rebuilds the room forgets the remembered ways (`G._ffk`, `G._hfk` in `refreshHome`), or the hero walks into the new furniture (`test/ways2.cjs`).

## Balance

The foe table is `FOE` in 21-game.js. `foeStrength` in 25-hero.js was fitted to 2,900 duels: Easy (under 0.7 of the hero's strength) and Fair (to 1.05) were never lost, Tough (to 1.5) about 1 in 100, Deadly often. The test player (`test/bot.cjs`) gets through 15 floors on Fair with 0 to 2 knock-outs, reaches level 49 or 50, strength 1.5 to 2.6 million and about 330 boxes. After changing numbers: `early.cjs` (first floors, all classes), `sum.cjs` (all floors), `duel.cjs` + `duel.py` (the rating).

## Saving

Several heroes, each written down whole: 28-save.js packs a game into a few short strings, 69-save.js puts them away. On the web page they live in the browser's own storage and nowhere else.

The same file can also run inside Claude as an artifact. There it keeps the heroes in the player's private account storage as well, so that they follow to other devices: the state with more turns wins, heroes of both devices are kept, and the player is asked once when the same hero went further elsewhere. Never write to the account before it has been read.

## Files

`node build.js` joins `src/` into `dist/index.html` (the game), `docs/` (the same page for the web, with a preview card and the terms) and `dist/sim.cjs` (the rules alone, for Node). **Look at its last line: only "dist/index.html … KB, 76 files" means it worked**; "SYNTAX" or "TWICE" leaves the old page in place. All files share one scope; every line that starts in column 0 with const/let/class/function counts as top level, so code inside functions is always indented and names must be unique. Files numbered under 30 are rules: no page, no Math.random, no Date; all chance through `G.dice`. `act(G, order)` returns a list of events, which the picture plays.

| files | what |
|---|---|
| 00 core, 01 mods (every number an item, race, perk can change), 02 states (burning, haste…) and ground effects | basics |
| 03 folk (12 races, 13 classes, specializations), 04 skills (27), 05 abilities (327; the newer ones in 05-abil-more), 06 perks (42) | the hero |
| 07 gear (111 kinds, 193 named pieces, 15 masterworks, 12 sets), 08 goods (81 potions, 51 scrolls, 41 bombs, 47 dishes, 28 gadgets, 128 books, 44 pieces of furniture), 09 tables, rooms, parts, recipes | things |
| 10 monsters (119 with helpers), 11 bosses (60 neighborhood, 15 city), 12 pets (18), 13 friends (14), 14 floors (15 themes), 15 guilds, clubs, shops, 16 quests, 17 achievements (231), 18 words | the world |
| 20 map (builds a floor), 21 game (state, turns, seeing), 22 fight, 23 minds, 24 loot, 25 hero (stats, strength), 26 town (going places, using things), 27-home (tables, rooms, crafting), 27-quest (quests and falling), 27-way (what a quest needs, where it is, and that it can be done), 28 saving, 29 walking and exploring | rules |
| 30 gl, 31 geometry, 32 font, 36 to 49 models, 50 tiles, 51 view, 52 show (plays the events), 53 effects, 54 small pictures, 55 the room where boxes are opened | picture |
| 56 audio, 57 music | sound |
| 60 ui, 61 texts, 62 play (finger, button, walking), 63 hud, 64 tell (hints, bosses, stories), 65 bag, 66 hero, 66-quest (the sign, the card, being led), 67-home (furnishing, bed, chest…), 67-tables (all table pages), 67-rooms (the three rooms), 67-town, 68 map and collection, 69 save, 70 main; page.html, style.css, web/ (head, terms) | page |

## Tests

They write to `$SP` or to `lte-test` in the temporary folder. Every hidden browser draws with the real graphics chip, so two or three at a time are plenty.

- Rules: `walks.cjs 1 15 3`, `ways.cjs 60`, `stuck.cjs`, `pack.cjs fighter,wizard 4`, `whole.cjs cleric 8 1`, `mercy.cjs`, `scroll.cjs` (area scrolls, own and foreign fire), `bot.cjs <class> <floors> <seeds>`.
- Quests: `quests.cjs story|jobs|pals|odd|doors <from> <to> <seeds>`: a robot that knows nothing but the plan finishes every quest of every kind, on fresh floors and on floors where nothing is left. `follow.mjs`: the same with a finger on the page, through two quests from the sign to the thanks.
- Doors: `doors.cjs new|explore <from> <to> <seeds>`, `doors.cjs older|inside`: a robot opens every door and walks through it both ways, on new floors, on seven floors of the first version (`older.json`, also half unlocked and with the hero in a doorway), and behind the doors of all inns, halls and clubs. `doors.mjs`: the same on the page with a finger, and the nest from the shop to the room.
- Things and home: `every.cjs goods|spells|make` (uses everything once, on foes and alone, and makes every recipe), `home.cjs [old sim.cjs]` (prices, upgrades, rooms, 260 old homes, whether money can be made in a circle), `ways2.cjs`.
- Furniture, tables and rooms with real touches, from the first day's room on: `furnish.mjs`, `turn.mjs` (turning, also with a mouse and keys), `PART=tables tables.mjs`, `PART=rooms tables.mjs`. **Test every feature from what a new player really has**, not from a rich test hero.
- Page: `watch.sh 45 bard:gel cook:bones` (a robot thumb plays fast while every text is read), the same with `FPS=120 SPEED=1` for a phone's pace, `words.mjs` (opens about 13,500 windows; "Knock Knock" is meant that way), `touch.mjs`, `hand.mjs` (the bag and the picture, with real touches), `models.mjs`, `safari.mjs` (the engine iPhones use, macOS only).
- Saving: `cloud.mjs two|clash|late|never|broken|full|gone|reload`.
- Pictures: `page.mjs <file> 402 750 3 '<steps>'`, `house.mjs` (the house with rooms and tables of any level), `zoo.mjs` (models by name). Layout only shows right with 3 pixels per point.
- `PAGE=docs/index.html` in front of a page test runs it on the web version, `PAGE=https://…` on a page that is online.
- `tools/pictures.mjs` makes every picture of the README, the preview card and the icon.
