/* ===== skills: they grow by doing (and by skill points). per: numbers for every level, at: something special at 5, 10, 15 and 20 ===== */
const SKILL = {
  blade: { n: 'Blades', i: 'sword', g: 'Weapons', tr: 'Hit things with swords.', per: { w_blade: 3 }, at: { 5: { crit: 5 }, 10: { cleave: 20 }, 15: { multi: 8 }, 20: { critd: 50 } } },
  axe: { n: 'Axes', i: 'axe', g: 'Weapons', tr: 'Hit things with axes.', per: { w_axe: 3 }, at: { 5: { c_bleed: 12 }, 10: { cleave: 30 }, 15: { exec: 25 }, 20: { critd: 50 } } },
  blunt: { n: 'Bonking', i: 'hammer', g: 'Weapons', tr: 'Hit things with anything blunt.', per: { w_blunt: 3 }, at: { 5: { c_stun: 6 }, 10: { pierce: 25 }, 15: { knock: 15 }, 20: { c_stun: 10 } } },
  dagger: { n: 'Daggers', i: 'dagger', g: 'Weapons', tr: 'Hit things with something small and sharp.', per: { w_dagger: 3 }, at: { 5: { back: 25 }, 10: { crit: 8 }, 15: { multi: 12 }, 20: { back: 60 } } },
  pole: { n: 'Long Sticks', i: 'spear', g: 'Weapons', tr: 'Hit things with spears, halberds and mops.', per: { w_pole: 3 }, at: { 5: { acc: 8 }, 10: { cleave: 25 }, 15: { first: 25 }, 20: { reach: 1 } } },
  bow: { n: 'Archery', i: 'bow', g: 'Weapons', tr: 'Hit things that are over there.', per: { w_bow: 3 }, at: { 5: { acc: 8 }, 10: { crit: 8 }, 15: { multi: 10 }, 20: { pierce: 40 } } },
  fist: { n: 'Fists', i: 'hand', g: 'Weapons', tr: 'Hit things with what you came with.', per: { w_fist: 3.5 }, at: { 5: { asp: 10 }, 10: { c_stun: 7 }, 15: { multi: 12 }, 20: { pierce: 40 } } },
  wand: { n: 'Wands & Staffs', i: 'wand', g: 'Weapons', tr: 'Zap things.', per: { w_wand: 3 }, at: { 5: { kmana: 2 }, 10: { cdr: 6 }, 15: { crit: 8 }, 20: { spl: 15 } } },
  shield: { n: 'Shields', i: 'shield', g: 'Weapons', tr: 'Block with a shield.', per: { block: 1 }, at: { 5: { arm: 3 }, 10: { thorn: 15 }, 15: { guard: 5 }, 20: { block: 10 } } },
  fire: { n: 'Fire', i: 'flame', g: 'Magic', tr: 'Cast fire spells.', per: { s_fire: 3 }, at: { 5: { c_burn: 8 }, 10: { r_fire: 25 }, 15: { cdr: 5 }, 20: { fire: 25 } } },
  ice: { n: 'Frost', i: 'flake', g: 'Magic', tr: 'Cast frost spells.', per: { s_ice: 3 }, at: { 5: { c_chill: 8 }, 10: { r_ice: 25 }, 15: { guard: 5 }, 20: { ice: 25 } } },
  bolt: { n: 'Lightning', i: 'spark', g: 'Magic', tr: 'Cast lightning spells.', per: { s_bolt: 3 }, at: { 5: { crit: 4 }, 10: { r_bolt: 25 }, 15: { c_stun: 4 }, 20: { bolt: 25 } } },
  nature: { n: 'Nature', i: 'leaf', g: 'Magic', tr: 'Cast nature spells.', per: { s_pois: 3 }, at: { 5: { reg: 25 }, 10: { r_pois: 25 }, 15: { heal: 15 }, 20: { pois: 25 } } },
  dark: { n: 'Shadow', i: 'skull', g: 'Magic', tr: 'Cast shadow spells.', per: { s_dark: 3 }, at: { 5: { leech: 2 }, 10: { r_dark: 25 }, 15: { sumd: 20 }, 20: { dark: 25 } } },
  holy: { n: 'Light', i: 'sun', g: 'Magic', tr: 'Cast holy spells.', per: { s_holy: 3, heal: 1 }, at: { 5: { v_undead: 15 }, 10: { r_dark: 20 }, 15: { heal: 15 }, 20: { holy: 25 } } },
  arc: { n: 'Arcane', i: 'star', g: 'Magic', tr: 'Cast arcane spells and songs.', per: { s_arc: 3 }, at: { 5: { mpp: 8 }, 10: { cost: 8 }, 15: { cdr: 6 }, 20: { mreg: 60 } } },
  tough: { n: 'Taking It', i: 'heart', g: 'Body', tr: 'Get hurt and survive.', per: { hpp: 1.2 }, at: { 5: { reg: 25 }, 10: { bad: 15 }, 15: { guard: 5 }, 20: { revive: 1 } } },
  dodge: { n: 'Dodging', i: 'feather', g: 'Body', tr: 'Be somewhere else when it lands.', per: { dodge: 0.8 }, at: { 5: { spd: 4 }, 10: { crit: 5 }, 15: { dodge: 5 }, 20: { multi: 6 } } },
  sneak: { n: 'Sneaking', i: 'ghost', g: 'Body', tr: 'Strike those who have not noticed.', per: { sneak: 3, back: 3 }, at: { 5: { back: 20 }, 10: { spd: 5 }, 15: { crit: 6 }, 20: { back: 50 } } },
  search: { n: 'Searching', i: 'eye', g: 'Body', tr: 'Find hidden things, open locks and chests.', per: { find: 4, trap: 3 }, at: { 5: { luck: 8 }, 10: { sight: 1 }, 15: { luck: 12 }, 20: { gold: 25 } } },
  beast: { n: 'Beast Handling', i: 'paw', g: 'Company', tr: 'Let a pet fight beside you.', per: { petd: 2.5, peth: 2.5 }, at: { 5: { v_beast: 10 }, 10: { petd: 12 }, 15: { peth: 20 }, 20: { petd: 25 } } },
  lead: { n: 'Leading', i: 'note', g: 'Company', tr: 'Let friends fight beside you.', per: { ald: 2, alh: 2 }, at: { 5: { price: 5 }, 10: { ald: 10 }, 15: { alh: 15 }, 20: { ald: 20 } } },
  haggle: { n: 'Haggling', i: 'coin', g: 'Company', tr: 'Buy and sell.', per: { price: 1.2 }, at: { 5: { gold: 8 }, 10: { luck: 8 }, 15: { gold: 15 }, 20: { price: 8 } } },
  bombs: { n: 'Bombs', i: 'bomb', g: 'Crafts', tr: 'Throw things that go off.', per: { bomb: 4 }, at: { 5: { r_fire: 10 }, 10: { bomb: 15 }, 15: { c_burn: 10 }, 20: { bomb: 30 } } },
  smith: { n: 'Smithing', i: 'anvil', g: 'Crafts', tr: 'Work at the anvil.', per: { arm: 1 }, at: { 5: { armp: 6 }, 10: { v_made: 20 }, 15: { armp: 8 }, 20: { dmg: 8 } } },
  brew: { n: 'Brewing', i: 'flask', g: 'Crafts', tr: 'Brew and drink potions.', per: { potion: 3 }, at: { 5: { r_pois: 10 }, 10: { dur: 15 }, 15: { bad: 15 }, 20: { potion: 40 } } },
  cook: { n: 'Cooking', i: 'bowl', g: 'Crafts', tr: 'Cook and eat.', per: { food: 5, hpp: 0.4 }, at: { 5: { reg: 20 }, 10: { hpp: 5 }, 15: { reg: 40 }, 20: { all: 3 } } },
};
const SKILLS = Object.keys(SKILL), SKILLMAX = 20;
/* practice needed for the next level */
const practice = (l) => round(12 + 9 * l + 1.6 * l * l);
/* everything a skill of level l gives */
const skillMods = (k, l) => { const S = SKILL[k], m = {}; for (const q in S.per) m[q] = S.per[q] * l; for (const a in S.at) if (l >= +a) addMods(m, S.at[a]); return m; };
