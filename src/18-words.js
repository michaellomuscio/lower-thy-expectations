/* ===== what The Floor says when something happens. She is dry, warm and nosy ===== */
const SAYS = {
  first: ['Mind your feet. I always do.', 'Ooh, visitors. Wipe your shoes. On me. There is nobody else.', 'Down is that way. It is always that way.'],
  stuck: ['Oh dear, you are wedged. Hold still, I will shift a little. There.', 'Stuck behind the furniture? Happens to everybody. I moved over.'],
  idle: ['Take your time. I am not going anywhere.', 'Are we standing? We are standing. Lovely.', 'You have something on your shoe. It is me.', 'I know a joke about stairs. It has steps.', 'Somebody dropped a coin on me in 1512. I still think about it.', 'My brother never says a word to me. He just hangs there.', 'Your left foot is a little heavier. I say this with love.'],
  low: ['You are dripping. Drink something red.', 'Careful. I have been bled on enough this week.', 'Your health is lower than I am. Well, nearly.'],
  back: ['There you are. I kept your spot warm.', 'Oh good, you again. The rats were getting full of themselves.', 'Welcome back. Nobody touched your things. One rat looked.'],
  knocked: ['You fell down. On me. I carried you to the last safe room. You are heavier than you look.', 'Up you get. I told them you were just tired.', 'That did not go well. The floor was nice, though. I am told.', 'You lost some coins on the way. I will not say who picked them up. It was a rat.'],
  dead: ['And that is that. I will remember your feet.', 'Lie still. I have you.'],
  level: ['Look at you! Level {n}. You are taking up more room already.', 'Level {n}. I felt that. Did you feel that?', 'Level {n}! Stand up straight. Straighter. There.', 'Level {n}. I am telling everybody downstairs.'],
  secret: ['Oh! That wall is not a wall. I would have told you. Eventually.', 'You found it! I had completely forgotten that room.'],
  boss: ['Here comes trouble. It has a name tag.', 'Somebody is about to fall on me. Try to make it them.', 'Big feet. BIG feet.'],
  bosswin: ['Down! And right on my good tiles.', 'That one had been standing on me for years. Thank you.', 'And everybody said it could not be done. By everybody I mean me.'],
  safe: ['Safe room. Nothing bites in here. Except the soup.', 'Take your shoes off. Please.'],
  home: ['Your very own piece of me. Try not to spill.', 'Home. I dusted. I am the dust.'],
  chest: ['Go on. Open it.', 'I have been keeping that for somebody.'], mimic: ['Ah. I should have mentioned the teeth.'], trap: ['That one is on you. Well, it was on me. Now it is on you.', 'Click. Never a good sound.', 'I would have said something, but I wanted to see your face.'],
  gate: ['The way down is behind that gate. It wants {n}.', 'He will not open for you. He opens for seals.'], stairs: ['Down we go. I am down there as well. I am everywhere. It is a gift.'], full: ['Your bag is full. Sell something. Or eat it.'], shop: ['Do not buy the first thing you see. Buy the shiny one.'],
  pal: ['A friend! I will need more space.'], pet: ['It is so SMALL. I can hardly feel it.'], perk: ['Pick one. You cannot have all of them. I asked.'],
};
/* The Floor finds a nice thing to say about whatever kills you */
const GLOAT = ['{a} did this. {A}! I am embarrassed for both of us.', 'Beaten by {a}. We will tell people it was two.', 'It was {a}. Next time, hit it first.', '{A}. Of all things.'];
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
/* the riddles of the sphinx: question, answers, which one is right */
const RIDDLE = [
  ['What has a bed but never sleeps, and a mouth but never eats?', ['A river', 'My uncle', 'A mimic'], 0], ['The more you take, the more you leave behind. What are they?', ['Coins', 'Steps', 'Regrets'], 1], ['What gets wetter the more it dries?', ['A towel', 'A cellar', 'A sense of humor'], 0], ['I have keys but open no door. What am I?', ['A janitor on a Monday', 'A piano', 'A locked box'], 1],
  ['What goes up and never comes down?', ['The Ceiling’s nose', 'Your age', 'Smoke'], 1], ['What can fill a room and takes up no space?', ['Light', 'A choir', 'Slime'], 0], ['What has teeth but cannot bite?', ['A chest', 'A comb', 'Grandfather'], 1], ['I speak without a mouth and answer without ears. What am I?', ['A ghost', 'An echo', 'The complaints office'], 1],
  ['What must be broken before you can use it?', ['An egg', 'A promise', 'A door'], 0], ['What has one eye and cannot see?', ['A cyclops at night', 'A needle', 'A storm'], 1], ['What belongs to you, but others use it more than you do?', ['Your purse', 'Your name', 'Your boots'], 1], ['What has many rings but no fingers?', ['A phone', 'A tree', 'A jeweler'], 1],
  ['What runs around the whole yard without moving?', ['A fence', 'A tired dog', 'Time'], 0], ['What do you lie on every night and walk on every day?', ['A bed', 'The Floor', 'The truth'], 1], ['What is so fragile that saying its name breaks it?', ['Silence', 'A goblin’s pride', 'Glass'], 0], ['What has a neck but no head?', ['A shirt', 'A zombie', 'A bottle'], 2],
];
