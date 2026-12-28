/* ===== abilities and spells, for heroes, friends, pets, monsters and bosses alike =====
   s: school (the skill it trains; w = the weapon in hand), el: element, i: icon, mp: mana, cd: turns until it is ready again
   aim: self | adj (somebody next to one) | foe (in sight, r tiles) | spot (a place, r tiles) | dir (a direction) | ally
   sh: one | ball | cone | line | ring | chain | front | sight | cross | x | rain | far (a ring that spares the middle), a: its size
   k: w = hits like the weapon, s = like a spell; d: how hard (1 = an ordinary hit), hits: several times, crit: more critical chance, leech: percent, un: times this against the unaware or helpless, vs: percent more against a kind
   st: states for those it hits [state, turns, chance], me: for oneself, al: for all friends near, h: heals this share of full health (al: everybody near), push, pull, leap, tp, sum: [who, how many, turns], zone: [what, turns]
   l5, l10, l15: what gets better at that level. book: can be learned from a book by anybody. tele: shown one turn ahead */
const ABIL = {
  /* everybody: what a race can do */
  wind2: { n: 'Second Wind', i: 'heart', s: 'tough', cd: 45, aim: 'self', h: 0.3, tx: 'Breathe in. Remember why you came.', l5: { h: 0.4 }, l10: { me: [['might', 5]] } },
  stoneskin: { n: 'Stone Skin', i: 'shield', s: 'tough', cd: 30, aim: 'self', me: [['guard', 8]], tx: 'Runs in the family.', l5: { me: [['guard', 10], ['spikes', 10]] }, l10: { cd: 22 } },
  starlight: { n: 'Starlight', i: 'star', s: 'arc', el: 'arc', cd: 14, aim: 'foe', r: 8, sh: 'chain', a: 2, k: 's', d: 1, me: [['light', 30]], tx: 'Old light, still sharp.', l5: { a: 3 }, l10: { st: [['blind', 3]] } },
  swipe: { n: 'Swipe', i: 'coin', s: 'sneak', cd: 12, aim: 'adj', k: 'w', d: 0.9, steal: 1, me: [['nimble', 2]], tx: 'A hit and a purse in one motion.', l5: { d: 1.2 }, l10: { cd: 8 } },
  warcry: { n: 'War Cry', i: 'horn', s: 'lead', cd: 26, aim: 'self', sh: 'ring', a: 3, st: [['fear', 3]], me: [['might', 6]], tx: 'Mostly vowels.', l5: { al: [['might', 6]] }, l10: { a: 4 } },
  skull: { n: 'Throw Skull', i: 'skull', s: 'dark', el: 'phys', cd: 9, aim: 'foe', r: 7, k: 'w', d: 1.2, st: [['fear', 2]], tx: 'It comes back. It always comes back.', l5: { d: 1.5 }, l10: { sh: 'chain', a: 3 } },
  spores: { n: 'Spore Cloud', i: 'cloud', s: 'nature', el: 'pois', cd: 20, aim: 'self', sh: 'ring', a: 2, zone: ['spore', 4], me: [['regen', 5]], tx: 'Excuse me.', l5: { a: 3 }, l10: { st: [['poison', 5]], d: 0.4, k: 's' } },
  scurry: { n: 'Scurry', i: 'boot', s: 'dodge', cd: 24, aim: 'self', me: [['haste', 6], ['nimble', 6]], tx: 'Very small steps, very many of them.', l5: { me: [['haste', 8], ['nimble', 8]] }, l10: { me: [['haste', 8], ['nimble', 8], ['veil', 3]] } },
  pounce: { n: 'Pounce', i: 'paw', s: 'dodge', cd: 12, aim: 'foe', r: 4, leap: 1, k: 'w', d: 1.3, crit: 30, tx: 'Wiggle first.', l5: { r: 5 }, l10: { st: [['stun', 1]] } },
  statue: { n: 'Statue', i: 'rock', s: 'tough', cd: 34, aim: 'self', me: [['stone', 3]], tx: 'Hold still. Be architecture.', l5: { me: [['stone', 4]] }, l10: { me: [['stone', 4], ['guard', 8]] } },
  tongue: { n: 'Tongue', i: 'tongue', s: 'dodge', cd: 9, aim: 'foe', r: 5, k: 'w', d: 0.7, pull: 5, st: [['root', 2]], tx: 'Faster than manners.', l5: { d: 1 }, l10: { st: [['root', 2], ['stun', 1]] } },
  split: { n: 'Split', i: 'drop', s: 'tough', cd: 30, aim: 'self', sum: ['gelling', 2, 14], tx: 'There is enough of you to go around.', l5: { sum: ['gelling', 3, 16] }, l10: { h: 0.15 } },
  /* fighter */
  bash: { n: 'Shield Bash', i: 'shield', s: 'shield', mp: 5, cd: 6, aim: 'adj', k: 'w', d: 0.8, st: [['stun', 2]], tx: 'The flat side.', l5: { d: 1.1 }, l10: { push: 2 }, l15: { sh: 'front' } },
  cleave: { n: 'Cleave', i: 'axe', s: 'w', mp: 5, cd: 4, aim: 'adj', sh: 'front', k: 'w', d: 1.15, tx: 'One swing, three complaints.', l5: { d: 1.4 }, l10: { st: [['bleed', 4]] }, l15: { cd: 3 }, book: 1 },
  taunt: { n: 'Come Here', i: 'horn', s: 'lead', mp: 4, cd: 12, aim: 'self', sh: 'ring', a: 5, taunt: 1, me: [['guard', 5]], tx: 'You know what you said about their mother.', l5: { me: [['guard', 7]] }, l10: { me: [['guard', 7], ['spikes', 7]] } },
  whirl: { n: 'Whirlwind', i: 'spiral', s: 'w', mp: 10, cd: 8, aim: 'self', sh: 'ring', a: 1, k: 'w', d: 1.35, tx: 'Do not try this near friends. It is fine, they duck.', l5: { d: 1.65 }, l10: { push: 1 }, l15: { a: 2 }, book: 1 },
  rally: { n: 'Rally', i: 'up', s: 'lead', mp: 12, cd: 18, aim: 'self', al: [['bless', 8]], h: 0.18, hal: 1, tx: 'Up. Up! Good.', l5: { h: 0.25 }, l10: { al: [['bless', 10], ['guard', 6]] }, book: 1 },
  bulwark: { n: 'Bulwark', i: 'shield', s: 'shield', mp: 12, cd: 16, aim: 'self', al: [['shield', 10, 0.3]], tx: 'Everybody behind me.', l5: { al: [['shield', 12, 0.4]] }, l10: { al: [['shield', 12, 0.45], ['guard', 5]] } },
  riposte: { n: 'En Garde', i: 'sword', s: 'blade', mp: 6, cd: 10, aim: 'self', me: [['riposte', 5], ['nimble', 5]], tx: 'After you. I insist.', l5: { me: [['riposte', 6], ['nimble', 6], ['keen', 6]] }, l10: { cd: 8 } },
  /* berserker */
  hew: { n: 'Big Chop', i: 'axe', s: 'w', mp: 7, cd: 5, aim: 'adj', k: 'w', d: 2, tx: 'Subtle as a door.', l5: { d: 2.4 }, l10: { st: [['sunder', 5]] }, l15: { d: 3 } },
  rage: { n: 'Rage', i: 'fist', s: 'tough', mp: 8, cd: 20, aim: 'self', me: [['rage', 9]], tx: 'Count to ten. Skip the numbers.', l5: { me: [['rage', 12]] }, l10: { h: 0.12 }, l15: { me: [['rage', 14], ['haste', 6]] } },
  leap: { n: 'Leap', i: 'boot', s: 'w', mp: 8, cd: 9, aim: 'spot', r: 4, leap: 1, sh: 'ball', a: 1, k: 'w', d: 1.1, tx: 'The landing is the attack.', l5: { d: 1.35 }, l10: { st: [['stun', 1]] }, l15: { r: 6 }, book: 1 },
  howl: { n: 'Howl', i: 'horn', s: 'lead', mp: 6, cd: 14, aim: 'self', sh: 'ring', a: 3, st: [['fear', 4]], tx: 'Neighbors three floors up have complained.', l5: { st: [['fear', 5], ['weak', 5]] }, l10: { a: 4 } },
  redmist: { n: 'Red Mist', i: 'drop', s: 'w', mp: 12, cd: 12, aim: 'self', sh: 'ring', a: 1, k: 'w', d: 1.4, leech: 50, tx: 'You feel better already.', l5: { d: 1.7 }, l10: { st: [['bleed', 5]] } },
  reap: { n: 'Reap', i: 'scythe', s: 'w', mp: 10, cd: 8, aim: 'dir', sh: 'line', a: 3, k: 'w', d: 1.8, finish: 60, tx: 'Harvest season.', l5: { d: 2.2 }, l10: { cd: 6 } },
  trample: { n: 'Trample', i: 'boot', s: 'w', mp: 10, cd: 9, aim: 'dir', sh: 'line', a: 5, dash: 1, k: 'w', d: 1.3, push: 1, st: [['stun', 1]], tx: 'In a straight line, through things.', l5: { d: 1.6 }, l10: { a: 6, me: [['guard', 4]] } },
  /* rogue */
  stab: { n: 'Backstab', i: 'dagger', s: 'sneak', mp: 5, cd: 4, aim: 'adj', k: 'w', d: 1.4, un: 2, tx: 'The back, ideally.', l5: { d: 1.7 }, l10: { st: [['bleed', 5]] }, l15: { un: 3 } },
  vanish: { n: 'Vanish', i: 'ghost', s: 'sneak', mp: 8, cd: 18, aim: 'self', me: [['veil', 7]], calm: 1, tx: 'Now you see you.', l5: { me: [['veil', 9], ['haste', 4]] }, l10: { h: 0.1 }, l15: { cd: 13 }, book: 1 },
  venom: { n: 'Envenom', i: 'drop', s: 'dagger', mp: 6, cd: 14, aim: 'self', me: [['envenom', 10]], tx: 'Do not lick.', l5: { me: [['envenom', 14]] }, l10: { cd: 10 } },
  step: { n: 'Shadow Step', i: 'moon', s: 'sneak', mp: 8, cd: 8, aim: 'foe', r: 6, behind: 1, k: 'w', d: 1.3, un: 1.5, tx: 'Arrive from the wrong side.', l5: { d: 1.6 }, l10: { r: 8 }, l15: { cd: 5 }, book: 1 },
  knives: { n: 'Fan of Knives', i: 'dagger', s: 'dagger', mp: 10, cd: 8, aim: 'self', sh: 'ring', a: 2, k: 'w', d: 0.9, st: [['bleed', 4]], tx: 'Pick them up afterwards.', l5: { a: 3 }, l10: { d: 1.2 }, book: 1 },
  deathmark: { n: 'Death Mark', i: 'aim', s: 'sneak', mp: 6, cd: 12, aim: 'foe', r: 7, st: [['mark', 6], ['weak', 6]], me: [['keen', 6]], tx: 'Nothing personal. Well.', l5: { st: [['mark', 8], ['weak', 8]] }, l10: { cd: 8 } },
  decoy: { n: 'Straw Double', i: 'hat', s: 'sneak', mp: 8, cd: 16, aim: 'spot', r: 4, sum: ['strawman', 1, 12], calm: 1, tx: 'It looks nothing like you. It works every time.', l5: { me: [['veil', 4]] }, l10: { cd: 12 } },
  /* ranger */
  aimed: { n: 'Aimed Shot', i: 'aim', s: 'bow', mp: 6, cd: 5, aim: 'foe', r: 9, bow: 1, k: 'w', d: 1.8, crit: 15, tx: 'Breathe out. Let go.', l5: { d: 2.2 }, l10: { pierce: 50 }, l15: { d: 2.8 } },
  tumble: { n: 'Tumble', i: 'boot', s: 'dodge', mp: 5, cd: 9, aim: 'spot', r: 3, tp: 1, me: [['nimble', 3], ['keen', 3]], tx: 'Elsewhere, quickly.', l5: { r: 4 }, l10: { cd: 6 }, book: 1 },
  volley: { n: 'Volley', i: 'bow', s: 'bow', mp: 9, cd: 7, aim: 'spot', r: 8, bow: 1, sh: 'ball', a: 1, k: 'w', d: 0.95, tx: 'Quantity has a quality of its own.', l5: { d: 1.2 }, l10: { st: [['slow', 3]] }, l15: { a: 2 } },
  snare: { n: 'Snare', i: 'trap', s: 'search', mp: 5, cd: 8, aim: 'spot', r: 5, zone: ['snare', 60], tx: 'Step here, please.', l5: { sh: 'ball', a: 1 }, l10: { cd: 5 }, book: 1 },
  longshot: { n: 'Long Arrow', i: 'spear', s: 'bow', mp: 10, cd: 8, aim: 'dir', sh: 'line', a: 9, bow: 1, k: 'w', d: 1.4, pierce: 40, tx: 'Everybody in a row.', l5: { d: 1.8 }, l10: { st: [['bleed', 5]] } },
  headshot: { n: 'Headshot', i: 'aim', s: 'bow', mp: 14, cd: 14, aim: 'foe', r: 11, bow: 1, k: 'w', d: 3.4, un: 1.4, tx: 'If it has a head.', l5: { d: 4.2 }, l10: { cd: 10 } },
  wolf: { n: 'Call the Wolf', i: 'paw', s: 'beast', mp: 14, cd: 24, aim: 'self', sum: ['wolfie', 1, 40], tx: 'It was following you anyway.', l5: { sum: ['wolfie', 2, 40] }, l10: { cd: 18 } },
  /* wizard, and fire, frost and lightning from books */
  firebolt: { n: 'Fire Bolt', i: 'flame', s: 'fire', el: 'fire', mp: 4, cd: 2, aim: 'foe', r: 7, k: 's', d: 1.3, st: [['burn', 3, 0.5]], tx: 'The first one everybody learns. Near curtains.', l5: { d: 1.6 }, l10: { st: [['burn', 4]] }, l15: { cd: 1 }, book: 1 },
  nova: { n: 'Frost Nova', i: 'flake', s: 'ice', el: 'ice', mp: 10, cd: 9, aim: 'self', sh: 'ring', a: 2, k: 's', d: 0.8, st: [['freeze', 2]], tx: 'Everybody stop.', l5: { d: 1.1 }, l10: { st: [['freeze', 3], ['chill', 6]] }, l15: { a: 3 }, book: 1 },
  blink: { n: 'Blink', i: 'spiral', s: 'arc', mp: 7, cd: 9, aim: 'spot', r: 6, tp: 1, tx: 'The space in between is not your problem.', l5: { r: 8 }, l10: { cd: 6 }, l15: { me: [['nimble', 3]] }, book: 1 },
  chain: { n: 'Chain Lightning', i: 'spark', s: 'bolt', el: 'bolt', mp: 9, cd: 5, aim: 'foe', r: 7, sh: 'chain', a: 4, k: 's', d: 1.05, tx: 'It introduces them to each other.', l5: { a: 5 }, l10: { d: 1.35 }, l15: { st: [['stun', 1, 0.4]] }, book: 1 },
  meteor: { n: 'Meteor', i: 'meteor', s: 'fire', el: 'fire', mp: 22, cd: 16, aim: 'spot', r: 8, sh: 'ball', a: 2, k: 's', d: 2.6, st: [['burn', 4]], tx: 'Indoors, yes. Mind the ceiling.', l5: { d: 3.2 }, l10: { zone: ['fire', 3] }, l15: { cd: 12 }, book: 1 },
  inferno: { n: 'Inferno', i: 'flame', s: 'fire', el: 'fire', mp: 18, cd: 14, aim: 'self', sh: 'ring', a: 3, k: 's', d: 1.5, zone: ['fire', 4], me: [['wall', 6]], tx: 'You will not feel a thing. They will.', l5: { d: 1.9 }, l10: { cd: 10 } },
  tempest: { n: 'Tempest', i: 'cloud', s: 'bolt', el: 'bolt', mp: 20, cd: 14, aim: 'self', sh: 'sight', a: 7, k: 's', d: 1.3, st: [['stun', 1, 0.5], ['soak', 6]], tx: 'Weather, by appointment.', l5: { d: 1.6 }, l10: { cd: 10 } },
  fireball: { n: 'Fireball', i: 'bomb', s: 'fire', el: 'fire', mp: 10, cd: 6, aim: 'spot', r: 7, sh: 'ball', a: 1, k: 's', d: 1.35, st: [['burn', 3]], tx: 'The classic.', l5: { d: 1.7 }, l10: { a: 2 }, l15: { cd: 4 }, book: 1 },
  flamewave: { n: 'Flame Wave', i: 'flame', s: 'fire', el: 'fire', mp: 9, cd: 6, aim: 'dir', sh: 'cone', a: 4, k: 's', d: 1.25, st: [['burn', 3]], tx: 'Wave back.', l5: { d: 1.55 }, l10: { push: 1 }, book: 1 },
  embershield: { n: 'Ember Shield', i: 'shield', s: 'fire', el: 'fire', mp: 9, cd: 18, aim: 'self', me: [['shield', 12, 0.2], ['spikes', 12], ['wall', 12]], tx: 'Warm to the touch. Do not touch.', l5: { me: [['shield', 14, 0.3], ['spikes', 14], ['wall', 14]] }, book: 1 },
  iceshard: { n: 'Ice Shard', i: 'flake', s: 'ice', el: 'ice', mp: 5, cd: 2, aim: 'foe', r: 7, k: 's', d: 1.2, st: [['chill', 4]], tx: 'Pointy water.', l5: { d: 1.5 }, l10: { sh: 'chain', a: 2 }, book: 1 },
  blizzard: { n: 'Blizzard', i: 'cloud', s: 'ice', el: 'ice', mp: 15, cd: 13, aim: 'spot', r: 7, sh: 'ball', a: 2, k: 's', d: 0.7, zone: ['frost', 6], st: [['chill', 5]], tx: 'Snow day.', l5: { d: 1 }, l10: { st: [['freeze', 2], ['chill', 6]] }, book: 1 },
  iceblock: { n: 'Ice Block', i: 'rock', s: 'ice', el: 'ice', mp: 10, cd: 26, aim: 'self', me: [['stone', 3]], h: 0.15, tx: 'Wait it out in there.', l5: { h: 0.25 }, l10: { sh: 'ring', a: 1, st: [['freeze', 2]] }, book: 1 },
  thunder: { n: 'Thunderclap', i: 'spark', s: 'bolt', el: 'bolt', mp: 9, cd: 9, aim: 'self', sh: 'ring', a: 2, k: 's', d: 0.9, st: [['stun', 1]], push: 1, tx: 'Clap once.', l5: { d: 1.2 }, l10: { st: [['stun', 2]] }, book: 1 },
  /* cleric and light */
  smite: { n: 'Smite', i: 'sun', s: 'holy', el: 'holy', mp: 5, cd: 3, aim: 'foe', r: 5, k: 's', d: 1.3, vs: { undead: 60 }, tx: 'With love.', l5: { d: 1.6 }, l10: { st: [['blind', 3]] }, l15: { leech: 25 }, book: 1 },
  mend: { n: 'Mend', i: 'plus', s: 'holy', mp: 8, cd: 6, aim: 'ally', r: 7, h: 0.32, tx: 'There, there.', l5: { h: 0.42 }, l10: { me: [], ta: [['regen', 5]] }, l15: { cd: 4 }, book: 1 },
  bless: { n: 'Blessing', i: 'sun', s: 'holy', mp: 9, cd: 16, aim: 'self', al: [['bless', 14]], tx: 'You all look taller.', l5: { al: [['bless', 18]] }, l10: { al: [['bless', 18], ['regen', 5]] }, book: 1 },
  sanctuary: { n: 'Sanctuary', i: 'home', s: 'holy', el: 'holy', mp: 14, cd: 18, aim: 'spot', r: 5, sh: 'ball', a: 2, zone: ['holy', 8], tx: 'Wipe your feet.', l5: { zone: ['holy', 11] }, l10: { cd: 13 }, book: 1 },
  begone: { n: 'Begone', i: 'horn', s: 'holy', el: 'holy', mp: 12, cd: 14, aim: 'self', sh: 'ring', a: 4, k: 's', d: 0.9, vs: { undead: 100 }, st: [['fear', 4]], tx: 'Politely, but with light.', l5: { d: 1.2 }, l10: { a: 5 } },
  judgment: { n: 'Judgment', i: 'hammer', s: 'blunt', el: 'holy', mp: 9, cd: 7, aim: 'adj', k: 'w', d: 2, h: 0.1, vs: { undead: 50 }, tx: 'Guilty.', l5: { d: 2.4 }, l10: { h: 0.18 } },
  miracle: { n: 'Miracle', i: 'star', s: 'holy', mp: 26, cd: 40, aim: 'self', h: 0.6, hal: 1, lift: 1, tx: 'Friends who fell get up again.', l5: { h: 0.8 }, l10: { cd: 30 } },
  cleanse: { n: 'Cleanse', i: 'drop', s: 'holy', mp: 6, cd: 12, aim: 'self', wash: 1, al: [['pure', 10]], tx: 'Behind the ears, too.', l5: { h: 0.12, hal: 1 }, book: 1 },
  /* necromancer and shadow */
  drain: { n: 'Drain Life', i: 'heart', s: 'dark', el: 'dark', mp: 6, cd: 3, aim: 'foe', r: 5, k: 's', d: 1.15, leech: 60, tx: 'They were not using it.', l5: { d: 1.45 }, l10: { r: 7 }, l15: { leech: 90 }, book: 1 },
  raise: { n: 'Raise Dead', i: 'skull', s: 'dark', mp: 12, cd: 12, aim: 'self', sum: ['bonepal', 1, 90], tx: 'Somebody’s uncle, probably.', l5: { sum: ['bonepal', 2, 90] }, l10: { cd: 9 }, l15: { sum: ['bonepal', 3, 120] }, book: 1 },
  hex: { n: 'Hex', i: 'eye', s: 'dark', el: 'dark', mp: 6, cd: 7, aim: 'foe', r: 6, k: 's', d: 0.6, st: [['weak', 7], ['mark', 7]], tx: 'You just looked at them.', l5: { sh: 'ball', a: 1 }, l10: { st: [['weak', 9], ['mark', 9], ['slow', 5]] }, book: 1 },
  bonespear: { n: 'Bone Spear', i: 'spear', s: 'dark', el: 'phys', mp: 9, cd: 6, aim: 'dir', sh: 'line', a: 7, k: 's', d: 1.4, pierce: 40, tx: 'Do not ask whose.', l5: { d: 1.8 }, l10: { st: [['bleed', 5]] } },
  plague: { n: 'Plague', i: 'cloud', s: 'dark', el: 'pois', mp: 13, cd: 11, aim: 'spot', r: 6, sh: 'ball', a: 2, k: 's', d: 0.5, st: [['poison', 8], ['weak', 4]], tx: 'Cover your mouth.', l5: { d: 0.9 }, l10: { zone: ['gas', 4] } },
  army: { n: 'Small Army', i: 'skull', s: 'dark', mp: 24, cd: 40, aim: 'self', sum: ['bonepal', 4, 40], tx: 'All the uncles.', l5: { sum: ['bonepal', 5, 50] }, l10: { cd: 30 } },
  pulse: { n: 'Death Pulse', i: 'skull', s: 'dark', el: 'dark', mp: 18, cd: 11, aim: 'self', sh: 'ring', a: 3, k: 's', d: 1.4, leech: 35, tx: 'In with the good air.', l5: { d: 1.8 }, l10: { st: [['weak', 5]] } },
  dread: { n: 'Dread', i: 'skull', s: 'dark', el: 'dark', mp: 9, cd: 13, aim: 'self', sh: 'ring', a: 4, st: [['fear', 5]], tx: 'Show them your tax return.', l5: { k: 's', d: 0.6 }, l10: { cd: 9 }, book: 1 },
  doomzone: { n: 'Pool of Night', i: 'moon', s: 'dark', el: 'dark', mp: 13, cd: 12, aim: 'spot', r: 6, sh: 'ball', a: 2, k: 's', d: 0.5, zone: ['doom', 7], tx: 'It is dark in there, and it is in there.', l5: { d: 0.9 }, l10: { zone: ['doom', 10] }, book: 1 },
  /* beastmaster and nature */
  sic: { n: 'Sic ’em', i: 'paw', s: 'beast', mp: 5, cd: 5, aim: 'foe', r: 8, petgo: 2.2, st: [['mark', 5]], tx: 'You point. It goes.', l5: { petgo: 2.8 }, l10: { st: [['mark', 6], ['bleed', 5]] }, l15: { cd: 3 } },
  treat: { n: 'Good Boy', i: 'bone', s: 'beast', mp: 7, cd: 10, aim: 'self', petheal: 0.5, petst: [['might', 8], ['haste', 8]], tx: 'Who is a good boy? Unclear. Everybody gets one.', l5: { petheal: 0.8 }, l10: { cd: 7 } },
  roots: { n: 'Entangle', i: 'root', s: 'nature', el: 'pois', mp: 8, cd: 9, aim: 'spot', r: 7, sh: 'ball', a: 1, k: 's', d: 0.6, st: [['root', 4]], tx: 'The garden has opinions.', l5: { d: 0.9 }, l10: { a: 2 }, book: 1 },
  wild: { n: 'Call of the Wild', i: 'leaf', s: 'beast', mp: 15, cd: 22, aim: 'self', sum: ['wildling', 2, 30], tx: 'Whoever is nearby.', l5: { sum: ['wildling', 3, 30] }, l10: { cd: 16 }, book: 1 },
  pack: { n: 'Pack Hunt', i: 'paw', s: 'lead', mp: 14, cd: 22, aim: 'self', al: [['haste', 7], ['keen', 7]], tx: 'Everybody run the same way.', l5: { al: [['haste', 9], ['keen', 9]] }, l10: { cd: 16 } },
  frenzy: { n: 'Frenzy', i: 'fist', s: 'beast', mp: 12, cd: 20, aim: 'self', petheal: 0.25, petst: [['rage', 10], ['haste', 10]], al: [['song', 8]], tx: 'Teeth, everywhere.', l5: { cd: 16 } },
  stampede: { n: 'Stampede', i: 'boot', s: 'nature', el: 'phys', mp: 16, cd: 13, aim: 'dir', sh: 'cone', a: 6, k: 's', d: 1.7, push: 2, st: [['stun', 1]], tx: 'Where did they come from? Where do they go?', l5: { d: 2.1 }, l10: { cd: 10 } },
  poisoncloud: { n: 'Poison Cloud', i: 'cloud', s: 'nature', el: 'pois', mp: 9, cd: 9, aim: 'spot', r: 7, sh: 'ball', a: 1, k: 's', d: 0.4, zone: ['gas', 6], st: [['poison', 5]], tx: 'Open a window. There are none.', l5: { a: 2 }, l10: { st: [['poison', 8]] }, book: 1 },
  thornskin: { n: 'Thorn Skin', i: 'thorn', s: 'nature', mp: 8, cd: 16, aim: 'self', me: [['spikes', 14], ['guard', 6]], tx: 'No hugs.', l5: { al: [['spikes', 14]] }, l10: { me: [['spikes', 18], ['guard', 10]] }, book: 1 },
  rain: { n: 'Healing Rain', i: 'drop', s: 'nature', mp: 12, cd: 18, aim: 'self', al: [['regen', 8]], h: 0.1, hal: 1, tx: 'Smells like cellar.', l5: { al: [['regen', 11]] }, l10: { h: 0.2 }, book: 1 },
  bees: { n: 'Bees', i: 'bee', s: 'nature', el: 'pois', mp: 9, cd: 10, aim: 'spot', r: 7, sh: 'ball', a: 1, k: 's', d: 0.5, zone: ['bees', 7], tx: 'Bees.', l5: { a: 2 }, l10: { zone: ['bees', 10] }, book: 1 },
  /* monk */
  flurry: { n: 'Flurry', i: 'fist', s: 'fist', mp: 6, cd: 5, aim: 'adj', k: 'w', d: 0.5, hits: 4, tx: 'One, two, and also three and four.', l5: { hits: 5 }, l10: { d: 0.6 }, l15: { hits: 6 } },
  palm: { n: 'Open Palm', i: 'hand', s: 'fist', mp: 6, cd: 6, aim: 'adj', k: 'w', d: 1.2, push: 3, st: [['stun', 1]], tx: 'Goodbye.', l5: { d: 1.5 }, l10: { push: 4, st: [['stun', 2]] }, book: 1 },
  dash: { n: 'Dash', i: 'boot', s: 'dodge', mp: 7, cd: 7, aim: 'dir', sh: 'line', a: 4, dash: 1, k: 'w', d: 1, tx: 'Through, not around.', l5: { d: 1.3 }, l10: { a: 5, cd: 5 }, book: 1 },
  calm: { n: 'Inner Calm', i: 'sun', s: 'tough', mp: 8, cd: 16, aim: 'self', h: 0.25, wash: 1, tx: 'Think of a pond.', l5: { h: 0.35 }, l10: { me: [['regen', 6]] }, book: 1 },
  crane: { n: 'Crane Stance', i: 'feather', s: 'dodge', mp: 8, cd: 14, aim: 'self', me: [['nimble', 6], ['riposte', 6]], tx: 'On one leg, for no reason they can see.', l5: { me: [['nimble', 8], ['riposte', 8]] } },
  quake: { n: 'Quake', i: 'crack', s: 'fist', mp: 12, cd: 9, aim: 'self', sh: 'ring', a: 2, k: 'w', d: 1.5, st: [['stun', 1]], tx: 'Sorry, says your hand to the Floor.', l5: { d: 1.9 }, l10: { a: 3 } },
  firebreath: { n: 'Fire Breath', i: 'flame', s: 'brew', el: 'fire', mp: 9, cd: 7, aim: 'dir', sh: 'cone', a: 4, k: 's', d: 1.4, st: [['burn', 4]], tx: 'It was that last sip.', l5: { d: 1.8 }, l10: { cd: 5 }, book: 1 },
  /* tinkerer */
  pocketbomb: { n: 'Pocket Bomb', i: 'bomb', s: 'bombs', el: 'fire', mp: 6, cd: 5, aim: 'spot', r: 6, sh: 'ball', a: 1, k: 's', d: 1.25, bomb: 1, tx: 'Also works in other people’s pockets.', l5: { d: 1.6 }, l10: { st: [['stun', 1]] }, l15: { cd: 3 } },
  turret: { n: 'Little Helper', i: 'gear', s: 'smith', mp: 11, cd: 14, aim: 'spot', r: 3, sum: ['turret', 1, 30], tx: 'Some assembly required.', l5: { sum: ['turret', 2, 30] }, l10: { cd: 10 }, book: 1 },
  grease: { n: 'Grease', i: 'drop', s: 'bombs', mp: 6, cd: 8, aim: 'spot', r: 6, sh: 'ball', a: 1, zone: ['slick', 8], tx: 'For the squeak. In their knees.', l5: { a: 2 }, l10: { st: [['slow', 5]] } },
  wire: { n: 'Shock Wire', i: 'spark', s: 'smith', el: 'bolt', mp: 9, cd: 7, aim: 'dir', sh: 'line', a: 6, k: 's', d: 1.2, zone: ['shock', 4], tx: 'Hold this end. No, do not.', l5: { d: 1.5 }, l10: { st: [['stun', 1]] } },
  rocket: { n: 'Rocket Boots', i: 'boot', s: 'bombs', el: 'fire', mp: 9, cd: 10, aim: 'spot', r: 6, leap: 1, sh: 'ball', a: 1, k: 's', d: 1.2, zone: ['fire', 2], tx: 'The left one is a little faster.', l5: { r: 8 }, l10: { cd: 7 } },
  bigboom: { n: 'The Big One', i: 'bomb', s: 'bombs', el: 'fire', mp: 18, cd: 14, aim: 'spot', r: 6, sh: 'ball', a: 3, k: 's', d: 2.2, push: 2, bomb: 1, tx: 'Everybody has one.', l5: { d: 2.8 }, l10: { cd: 10 } },
  mech: { n: 'Walking Armor', i: 'gear', s: 'smith', mp: 16, cd: 26, aim: 'self', me: [['shield', 14, 0.6], ['big', 14]], tx: 'It has cup holders.', l5: { me: [['shield', 18, 0.8], ['big', 18]] }, l10: { cd: 20 } },
  /* bard */
  wrongnote: { n: 'Wrong Note', i: 'note', s: 'arc', el: 'arc', mp: 5, cd: 3, aim: 'dir', sh: 'cone', a: 4, k: 's', d: 1.1, st: [['daze', 2, 0.4]], tx: 'On purpose. Mostly.', l5: { d: 1.4 }, l10: { st: [['daze', 3, 0.7]] } },
  march: { n: 'Marching Song', i: 'note', s: 'lead', mp: 8, cd: 14, aim: 'self', al: [['song', 12]], tx: 'It has one word and the word is “left.”', l5: { al: [['song', 16]] }, l10: { al: [['song', 16], ['keen', 6]] }, book: 1 },
  lullaby: { n: 'Lullaby', i: 'moon', s: 'arc', mp: 9, cd: 14, aim: 'self', sh: 'ring', a: 4, st: [['sleep', 6]], tx: 'The one about the falling cradle.', l5: { st: [['sleep', 9]] }, l10: { cd: 10 }, book: 1 },
  solo: { n: 'Loud Solo', i: 'spark', s: 'arc', el: 'arc', mp: 12, cd: 9, aim: 'self', sh: 'ring', a: 3, k: 's', d: 1.4, push: 1, tx: 'Eleven.', l5: { d: 1.8 }, l10: { st: [['stun', 1]] } },
  encore: { n: 'Encore', i: 'spiral', s: 'lead', mp: 10, cd: 40, aim: 'self', again: 1, al: [['focus', 6]], tx: 'Everything once more, from the top.', l5: { cd: 32 }, l10: { cd: 25 } },
  saga: { n: 'Saga', i: 'horn', s: 'lead', mp: 14, cd: 22, aim: 'self', al: [['saga', 16]], tx: 'You are all in it.', l5: { al: [['saga', 20], ['song', 10]] }, l10: { cd: 16 } },
  punchline: { n: 'Punchline', i: 'hat', s: 'arc', el: 'arc', mp: 12, cd: 12, aim: 'foe', r: 7, k: 's', d: 1, st: [['hen', 7]], tx: 'Why did the chicken? You will see.', l5: { sh: 'ball', a: 1 }, l10: { cd: 8 } },
  /* janitor */
  wetfloor: { n: 'Wet Floor', i: 'drop', s: 'pole', el: 'ice', mp: 6, cd: 5, aim: 'dir', sh: 'cone', a: 3, k: 'w', d: 0.7, zone: ['slick', 6], st: [['soak', 8]], tx: 'You were warned. There is a sign.', l5: { d: 1 }, l10: { a: 4 }, l15: { st: [['soak', 8], ['stun', 1]] } },
  sweep: { n: 'Clean Sweep', i: 'mop', s: 'pole', mp: 6, cd: 6, aim: 'self', sh: 'ring', a: 1, k: 'w', d: 1.1, push: 2, tx: 'Out. Out, out, out.', l5: { d: 1.4 }, l10: { a: 2 } },
  bleach: { n: 'Bleach', i: 'flask', s: 'nature', el: 'pois', mp: 8, cd: 8, aim: 'spot', r: 5, sh: 'ball', a: 1, k: 'w', d: 0.8, zone: ['acid', 5], tx: 'Kills 99.9 percent of them.', l5: { d: 1.1 }, l10: { a: 2 } },
  sign: { n: 'Caution Sign', i: 'sign', s: 'lead', mp: 7, cd: 16, aim: 'spot', r: 4, sum: ['cautionsign', 1, 14], calm: 1, tx: 'They have to read it. It is the law.', l5: { sum: ['cautionsign', 2, 14] }, l10: { cd: 11 } },
  trashday: { n: 'Trash Day', i: 'sack', s: 'pole', mp: 12, cd: 9, aim: 'spot', r: 5, sh: 'ball', a: 1, k: 'w', d: 1.2, junk: 0.04, tx: 'Harder for every piece of gear in your bag.', l5: { d: 1.5 }, l10: { st: [['stun', 1]] } },
  flush: { n: 'Flush', i: 'spiral', s: 'pole', el: 'ice', mp: 14, cd: 12, aim: 'spot', r: 6, sh: 'ball', a: 3, k: 's', d: 1.3, pull: 3, st: [['soak', 8], ['slow', 3]], tx: 'Round and round.', l5: { d: 1.7 }, l10: { cd: 9 } },
  lightsout: { n: 'Lights Out', i: 'moon', s: 'sneak', mp: 14, cd: 18, aim: 'self', sh: 'sight', a: 8, st: [['blind', 6], ['stun', 1]], me: [['veil', 4]], tx: 'Building closes in one minute.', l5: { st: [['blind', 7], ['stun', 2]] }, l10: { cd: 13 } },
  /* cook */
  pan: { n: 'Frying Pan', i: 'pan', s: 'blunt', mp: 5, cd: 4, aim: 'adj', k: 'w', d: 1.5, st: [['stun', 1, 0.6]], tx: 'It rings in B flat.', l5: { d: 1.8 }, l10: { st: [['stun', 2, 0.8]] }, l15: { sh: 'front' } },
  soup: { n: 'Hot Soup', i: 'bowl', s: 'cook', mp: 9, cd: 13, aim: 'self', h: 0.2, hal: 1, al: [['regen', 5]], tx: 'With bits.', l5: { h: 0.28 }, l10: { al: [['regen', 6], ['might', 6]] }, book: 1 },
  flambe: { n: 'Flambé', i: 'flame', s: 'cook', el: 'fire', mp: 8, cd: 6, aim: 'dir', sh: 'cone', a: 3, k: 'w', d: 1.2, st: [['burn', 4]], tx: 'Stand back. Not you.', l5: { d: 1.5 }, l10: { a: 4 } },
  season: { n: 'Season', i: 'leaf', s: 'cook', mp: 5, cd: 7, aim: 'foe', r: 5, st: [['mark', 7]], tasty: 1, tx: 'Takes more damage and tastes better: more ingredients.', l5: { sh: 'ball', a: 1 }, l10: { st: [['mark', 9], ['weak', 6]] } },
  julienne: { n: 'Julienne', i: 'dagger', s: 'cook', mp: 9, cd: 6, aim: 'adj', k: 'w', d: 0.75, hits: 3, st: [['bleed', 5]], tx: 'Thin, even strips.', l5: { hits: 4 }, l10: { d: 0.95 } },
  primecut: { n: 'Prime Cut', i: 'axe', s: 'cook', mp: 11, cd: 9, aim: 'adj', k: 'w', d: 2.2, finish: 80, leech: 25, tasty: 1, tx: 'Against the grain.', l5: { d: 2.7 }, l10: { cd: 6 } },
  feast: { n: 'Feast', i: 'bowl', s: 'cook', mp: 18, cd: 30, aim: 'self', h: 0.3, hal: 1, al: [['might', 14], ['guard', 14]], tx: 'Sit. Eat. Hit.', l5: { al: [['might', 18], ['guard', 18]] }, l10: { cd: 22 } },
  /* arcane, from books */
  missile: { n: 'Magic Missile', i: 'star', s: 'arc', el: 'arc', mp: 4, cd: 1, aim: 'foe', r: 8, k: 's', d: 0.45, hits: 2, sure: 1, tx: 'Never misses. Is rather proud of it.', l5: { hits: 3 }, l10: { hits: 4 }, l15: { hits: 5 }, book: 1 },
  mirror: { n: 'Mirror Image', i: 'ghost', s: 'arc', mp: 12, cd: 22, aim: 'self', sum: ['image', 2, 12], tx: 'One of you is the good-looking one.', l5: { sum: ['image', 3, 14] }, book: 1 },
  hasten: { n: 'Hurry', i: 'boot', s: 'arc', mp: 10, cd: 20, aim: 'self', me: [['haste', 8]], tx: 'For people who are late.', l5: { al: [['haste', 8]] }, l10: { cd: 15 }, book: 1 },
  slowtime: { n: 'Treacle', i: 'shell', s: 'arc', mp: 9, cd: 12, aim: 'self', sh: 'ring', a: 4, st: [['slow', 6], ['chill', 4]], tx: 'They have all the time in the world.', l5: { st: [['slow', 9], ['chill', 7]] }, book: 1 },
  magearmor: { n: 'Paper Armor', i: 'shield', s: 'arc', mp: 10, cd: 18, aim: 'self', me: [['shield', 18, 0.35]], tx: 'Folded very well.', l5: { me: [['shield', 20, 0.5]] }, l10: { al: [['shield', 14, 0.25]] }, book: 1 },
  yank: { n: 'Yank', i: 'hand', s: 'arc', el: 'arc', mp: 5, cd: 6, aim: 'foe', r: 8, k: 's', d: 0.7, pull: 7, st: [['stun', 1]], tx: 'Come here a second.', l5: { d: 1 }, l10: { sh: 'ball', a: 1 }, book: 1 },
  henify: { n: 'Chicken', i: 'hen', s: 'arc', mp: 11, cd: 15, aim: 'foe', r: 7, st: [['hen', 8]], tx: 'Works on nearly everything. Bosses only cluck.', l5: { cd: 11 }, l10: { sh: 'ball', a: 1 }, book: 1 },
  charming: { n: 'Charm', i: 'heart', s: 'lead', mp: 13, cd: 18, aim: 'foe', r: 6, st: [['charm', 10]], tx: 'You have such nice tusks.', l5: { st: [['charm', 14]] }, l10: { cd: 13 }, book: 1 },
  mapping: { n: 'Sense Rooms', i: 'eye', s: 'search', mp: 10, cd: 60, aim: 'self', map: 9, me: [['light', 40]], tx: 'The Floor lets you peek.', l5: { map: 13 }, l10: { cd: 40 }, book: 1 },

  /* ===== what monsters do ===== */
  mrock: { n: 'Throws a rock', aim: 'foe', r: 4, cd: 4, k: 'w', d: 0.7, el: 'phys', shot: 'stone' }, marrow: { n: 'Arrow', aim: 'foe', r: 7, cd: 0, k: 'w', d: 0.9, el: 'phys', shot: 'bolt' }, mbomb: { n: 'Firebomb', aim: 'spot', r: 5, cd: 6, sh: 'ball', a: 1, k: 'w', d: 1, el: 'fire', st: [['burn', 3]], tele: 1 },
  mspit: { n: 'Spit', aim: 'foe', r: 5, cd: 4, k: 'w', d: 0.7, el: 'pois', st: [['poison', 4]] }, mfire: { n: 'Fire', aim: 'foe', r: 6, cd: 2, k: 'w', d: 1, el: 'fire', st: [['burn', 3, 0.5]] }, mfrost: { n: 'Frost', aim: 'foe', r: 6, cd: 2, k: 'w', d: 0.9, el: 'ice', st: [['chill', 3, 0.6]] },
  mzap: { n: 'Zap', aim: 'foe', r: 6, cd: 2, k: 'w', d: 1, el: 'bolt' }, mdark: { n: 'Shadow', aim: 'foe', r: 6, cd: 2, k: 'w', d: 1, el: 'dark' }, mholy: { n: 'Hymn', aim: 'foe', r: 6, cd: 2, k: 'w', d: 1, el: 'holy' }, mquill: { n: 'Quill', aim: 'foe', r: 7, cd: 0, k: 'w', d: 0.75, el: 'phys', st: [['bleed', 3, 0.4]], shot: 'bolt' },
  mweb: { n: 'Web', aim: 'foe', r: 6, cd: 7, st: [['root', 3]], zone: ['web', 8] }, mblind: { n: 'Dust', aim: 'foe', r: 3, cd: 8, st: [['blind', 4]] }, mink: { n: 'Ink', aim: 'foe', r: 5, cd: 6, k: 'w', d: 0.6, el: 'dark', st: [['blind', 4]] }, mscream: { n: 'Scream', aim: 'self', sh: 'ring', a: 4, cd: 10, st: [['fear', 3]], say: 'EEEE' },
  mhush: { n: 'Shh', aim: 'foe', r: 6, cd: 8, k: 'w', d: 0.4, el: 'arc', st: [['hush', 5]], say: 'Shh.' }, mtongue: { n: 'Tongue', aim: 'foe', r: 5, cd: 7, k: 'w', d: 0.6, pull: 5 }, mleap: { n: 'Leap', aim: 'foe', r: 4, cd: 6, leap: 1, k: 'w', d: 1.1 }, mcharge: { n: 'Charge', aim: 'dir', sh: 'line', a: 6, cd: 7, dash: 1, k: 'w', d: 1.5, push: 2, st: [['stun', 1, 0.5]], tele: 1 },
  mheal: { n: 'Mends', aim: 'ally', r: 6, cd: 4, h: 0.25 }, mrally: { n: 'Rouses', aim: 'self', cd: 14, al: [['might', 6], ['haste', 4]], say: 'Get them!' }, mshell: { n: 'Curls up', aim: 'self', cd: 9, me: [['guard', 4]] }, mroots: { n: 'Roots', aim: 'foe', r: 6, cd: 8, k: 'w', d: 0.5, el: 'pois', st: [['root', 3]] },
  mcurse: { n: 'Curse', aim: 'foe', r: 6, cd: 9, k: 'w', d: 0.4, el: 'dark', st: [['weak', 5], ['curse', 25]] }, mdaze: { n: 'Laughter', aim: 'self', sh: 'ring', a: 3, cd: 9, st: [['daze', 3]], say: 'HA HA HA' }, mlull: { n: 'Lullaby', aim: 'foe', r: 5, cd: 12, st: [['sleep', 4]] }, mblink: { n: 'Blinks', aim: 'self', cd: 7, hop: 5 },
  mbreath: { n: 'Fire breath', aim: 'dir', sh: 'cone', a: 4, cd: 6, k: 'w', d: 1.3, el: 'fire', st: [['burn', 4]], tele: 1 }, micebreath: { n: 'Ice breath', aim: 'dir', sh: 'cone', a: 4, cd: 6, k: 'w', d: 1.1, el: 'ice', st: [['chill', 5], ['freeze', 1, 0.4]], tele: 1 }, msteam: { n: 'Steam', aim: 'dir', sh: 'cone', a: 3, cd: 5, k: 'w', d: 1.1, el: 'fire', st: [['blind', 2]], tele: 1 },
  mslam: { n: 'Slam', aim: 'spot', r: 2, cd: 5, sh: 'ball', a: 1, k: 'w', d: 1.7, st: [['stun', 1, 0.6]], tele: 1 }, mbeam: { n: 'Beam', aim: 'dir', sh: 'line', a: 8, cd: 4, k: 'w', d: 1.5, el: 'arc', tele: 1 }, mrain: { n: 'Falling rocks', aim: 'spot', r: 8, cd: 6, sh: 'rain', a: 7, k: 'w', d: 1.3, tele: 1 }, mthrow: { n: 'Throw', aim: 'adj', cd: 7, k: 'w', d: 1.1, push: 4 },
  mdrain: { n: 'Drains', aim: 'foe', r: 4, cd: 5, k: 'w', d: 1, el: 'dark', leech: 80 }, msunder: { n: 'Corrodes', aim: 'adj', cd: 6, k: 'w', d: 0.8, st: [['sunder', 6]] }, mpinch: { n: 'Pinches', aim: 'adj', cd: 6, k: 'w', d: 1, st: [['root', 3]] }, msting: { n: 'Sting', aim: 'adj', cd: 5, k: 'w', d: 1.2, el: 'pois', st: [['poison', 6]] }, mflurry: { n: 'Slashes', aim: 'adj', cd: 5, k: 'w', d: 0.5, hits: 3 },
  mrats: { n: 'Calls rats', aim: 'self', cd: 14, sum: ['rat', 2] }, mbones: { n: 'Raises bones', aim: 'self', cd: 14, sum: ['skel', 1] }, mspiders: { n: 'Hatches', aim: 'self', cd: 9, sum: ['spiderling', 2] }, mspores: { n: 'Spore cloud', aim: 'self', sh: 'ring', a: 1, cd: 9, zone: ['spore', 3] }, mclean: { n: 'Dusts you off', aim: 'foe', r: 4, cd: 8, k: 'w', d: 0.7, strip: 1 }, mplate: { n: 'Plate', aim: 'foe', r: 6, cd: 1, k: 'w', d: 0.7, el: 'phys', shot: 'plate' },
  msnow: { n: 'Snowball', aim: 'foe', r: 6, cd: 3, k: 'w', d: 0.9, el: 'ice', st: [['chill', 3]], shot: 'snow' }, mknife: { n: 'Knife', aim: 'foe', r: 6, cd: 1, k: 'w', d: 0.8, el: 'phys', shot: 'knife' }, mfix: { n: 'Repairs', aim: 'ally', r: 5, cd: 5, h: 0.2, only: 'made' }, mrandom: { n: 'Gaze', aim: 'foe', r: 7, cd: 2, k: 'w', d: 0.7, el: 'arc', gaze: 1 }, mstone: { n: 'Turns to stone', aim: 'self', cd: 16, me: [['stone', 2]], h: 0.12 }, mwhip: { n: 'Whip', aim: 'foe', r: 3, cd: 4, k: 'w', d: 1, el: 'fire', pull: 2 },
  mgas: { n: 'Gas', aim: 'spot', r: 5, cd: 8, sh: 'ball', a: 1, zone: ['gas', 5] }, mfirefloor: { n: 'Embers', aim: 'spot', r: 5, cd: 7, sh: 'ball', a: 1, zone: ['fire', 4], tele: 1 }, mshadow: { n: 'Copies you', aim: 'foe', r: 6, cd: 3, k: 'w', d: 1.1, el: 'dark' }, mhook: { n: 'Hook', aim: 'foe', r: 6, cd: 8, k: 'w', d: 0.7, pull: 6, st: [['stun', 1]] },

  /* ===== what bosses do. All of the heavy ones are shown on the ground one turn ahead ===== */
  bslam: { n: 'Slam', aim: 'spot', r: 3, cd: 4, sh: 'ball', a: 1, k: 'w', d: 1.8, st: [['stun', 1, 0.5]], tele: 1 }, bquake: { n: 'Quake', aim: 'self', sh: 'ring', a: 2, cd: 6, k: 'w', d: 1.6, push: 1, tele: 1 }, bcross: { n: 'Cross', aim: 'self', sh: 'cross', a: 7, cd: 6, k: 'w', d: 1.6, tele: 1 }, bx: { n: 'Diagonals', aim: 'self', sh: 'x', a: 7, cd: 6, k: 'w', d: 1.6, tele: 1 },
  bfar: { n: 'Outer ring', aim: 'self', sh: 'far', a: 5, cd: 7, k: 'w', d: 1.6, tele: 1, hint: 'Safe close up' }, brain: { n: 'Rain', aim: 'spot', r: 9, cd: 5, sh: 'rain', a: 12, k: 'w', d: 1.4, tele: 1 }, bcharge: { n: 'Charge', aim: 'dir', sh: 'line', a: 9, cd: 6, dash: 1, k: 'w', d: 1.8, push: 2, st: [['stun', 1]], tele: 1 }, bcone: { n: 'Breath', aim: 'dir', sh: 'cone', a: 6, cd: 5, k: 'w', d: 1.6, tele: 1 },
  bcall: { n: 'Calls for help', aim: 'self', cd: 13, callin: 3 }, bpull: { n: 'Come here', aim: 'self', sh: 'ring', a: 7, cd: 9, k: 'w', d: 0.4, pull: 6 }, benrage: { n: 'Loses patience', aim: 'self', cd: 99, me: [['rage', 40], ['haste', 14]] }, bheal: { n: 'Eats something', aim: 'self', cd: 16, h: 0.1 }, bshield: { n: 'Shields up', aim: 'self', cd: 15, me: [['shield', 12, 0.12]] }, bpools: { n: 'Puddles', aim: 'spot', r: 8, cd: 7, sh: 'rain', a: 9, tele: 1 },
  bhop: { n: 'Elsewhere', aim: 'self', cd: 8, hop: 7 }, bcurse: { n: 'Curse', aim: 'self', sh: 'ring', a: 6, cd: 12, st: [['weak', 4]] }, bcopy: { n: 'Doubles', aim: 'self', cd: 22, twins: 2 }, bvolley: { n: 'Volley', aim: 'foe', r: 8, cd: 3, k: 'w', d: 0.55, hits: 3 }, bbolt: { n: 'Bolt', aim: 'foe', r: 8, cd: 2, k: 'w', d: 0.95 }, bbig: { n: 'Everything', aim: 'self', sh: 'ring', a: 3, cd: 11, k: 'w', d: 2.3, tele: 2 },
};
Object.assign(ABIL, MOREABIL);
for (const k in ABIL) { ABIL[k].id = k; if (ABIL[k].book && ABIL[k].q === undefined) ABIL[k].q = BOOKQ[k] === undefined ? 1 : BOOKQ[k]; }
const ABILMAX = 15, BOOKS = Object.keys(ABIL).filter((k) => ABIL[k].book);
/* an ability as it is at level l */
const abilAt = (k, l) => { const A = ABIL[k], o = { ...A }; for (const s of [5, 10, 15]) if (l >= s && A['l' + s]) Object.assign(o, A['l' + s]); o.lv = l; o.mul = 1 + 0.09 * (l - 1); return o; };
/* the same spell, sent to a spot instead of going off around the one who casts it */
const afar = (A, r) => ({ ...A, aim: 'spot', sh: 'ball', r });
/* uses needed for the next level */
const drill = (l) => 5 + 3 * l;
