/* ===== every number that a race, a class, a skill, a perk, a piece of gear, a potion, a guild or a bed can change. One table, so everything can be added up and everything explains itself ===== */
/* # is the number. A second text is for negative numbers */
const MODS = {
  str: '+# Strength', agi: '+# Agility', tou: '+# Toughness', wit: '+# Wits', cha: '+# Charm', all: '+# to every attribute',
  hp: '+# health', hpp: '+#% health', mp: '+# mana', mpp: '+#% mana', reg: 'wounds close #% faster', mreg: 'mana returns #% faster',
  arm: '+# armor', armp: '+#% armor', dodge: '+#% to dodge', acc: '+#% to hit', crit: '+#% critical chance', critd: '+#% critical damage', block: '+#% to block',
  dmg: '+#% damage', mel: '+#% melee damage', ran: '+#% ranged damage', spl: '+#% spell damage', heal: '+#% healing',
  phys: '+#% physical damage', fire: '+#% fire damage', ice: '+#% frost damage', bolt: '+#% lightning damage', pois: '+#% poison damage', dark: '+#% shadow damage', holy: '+#% holy damage',
  r_phys: '#% less physical damage', r_fire: '#% less fire damage', r_ice: '#% less frost damage', r_bolt: '#% less lightning damage', r_pois: '#% less poison damage', r_dark: '#% less shadow damage', r_holy: '#% less holy damage', res: '#% less damage from all magic',
  h_fire: 'hits add #% fire', h_ice: 'hits add #% frost', h_bolt: 'hits add #% lightning', h_pois: 'hits add #% poison', h_dark: 'hits add #% shadow', h_holy: 'hits add #% holy',
  c_burn: '#% chance to set on fire', c_chill: '#% chance to chill', c_stun: '#% chance to stun', c_poison: '#% chance to poison', c_bleed: '#% chance to make bleed', c_fear: '#% chance to frighten', c_weak: '#% chance to weaken',
  leech: '#% of damage heals you', kheal: 'a kill heals #%', kmana: 'a kill gives # mana', thorn: 'attackers take #% back',
  spd: '#% faster on foot', asp: '#% faster attacks', cdr: 'abilities ready #% sooner', cost: 'abilities cost #% less mana',
  gold: '+#% coins', xp: '+#% experience', skx: '+#% skill practice', luck: '+#% better finds', price: 'shops #% cheaper',
  sight: '+# sight', sneak: '#% harder to notice', find: '+#% to find hidden things', trap: 'traps hurt #% less',
  petd: '+#% pet damage', peth: '+#% pet health', ald: '+#% friends’ damage', alh: '+#% friends’ health', sumd: '+#% strength of summoned helpers', sumt: 'summoned helpers stay #% longer',
  potion: '+#% from potions', food: 'food lasts #% longer', bomb: '+#% bomb damage', trapd: '+#% damage from your own traps',
  v_undead: '+#% damage to the undead', v_beast: '+#% damage to beasts', v_boss: '+#% damage to bosses', v_made: '+#% damage to made things', v_folk: '+#% damage to folk with hands', v_goo: '+#% damage to goo and plants',
  first: '+#% damage to the unhurt', exec: '+#% damage to the nearly beaten', low: '+#% damage while below half health', back: '+#% damage to the unaware',
  cleave: '#% of a hit also strikes neighbors', reach: '+# reach', pierce: 'ignores #% of armor', knock: '#% chance to knock back', multi: '#% chance to strike twice', slow: '#% chance to slow',
  w_blade: '+#% damage with blades', w_axe: '+#% damage with axes', w_blunt: '+#% damage with blunt weapons', w_dagger: '+#% damage with daggers', w_pole: '+#% damage with polearms', w_bow: '+#% damage with bows', w_fist: '+#% damage with fists', w_wand: '+#% damage with wands and staffs',
  s_fire: 'fire spells +#%', s_ice: 'frost spells +#%', s_bolt: 'lightning spells +#%', s_pois: 'nature spells +#%', s_dark: 'shadow spells +#%', s_holy: 'holy spells +#%', s_arc: 'arcane spells +#%',
  revive: 'gets back up # time a floor', start: 'begins fights with a #% shield', dur: 'good effects last #% longer', bad: 'bad effects pass #% sooner', guard: 'takes #% less damage', frail: 'takes #% more damage', perks: '+# perk to choose', bag: '+# places in the bag',
  box: '+# thing in every loot box', mats: '+#% materials from everything', pets: '+# pet at your side', friends: '+# friend in the party', quick: 'potions and food take no time', rest: 'resting in a safe room lasts #% longer', hoard: '+#% damage for every 1,000 coins you carry (at most 25%)',
};
const modText = (k, v) => { const s = MODS[k]; if (!s) return k + ' ' + v; const a = String(abs(round(v * 10) / 10)); if (v >= 0) return s.replace('#', a); if (s.includes('+#')) return s.replace('+#', '−' + a); return { spd: `${a}% slower on foot`, asp: `${a}% slower attacks`, price: `shops ${a}% dearer`, cost: `abilities cost ${a}% more mana`, sneak: `${a}% easier to notice`, reg: `wounds close ${a}% slower`, bad: `bad effects last ${a}% longer` }[k] || (k.startsWith('r_') || k === 'res' ? s.replace('less', 'more').replace('#', a) : '−' + s.replace('#', a)); };
/* the good ones first */
const modList = (m) => Object.keys(m || {}).filter((k) => m[k]).sort((a, b) => (m[a] < 0) - (m[b] < 0)).map((k) => [modText(k, m[k]), m[k] < 0 && k !== 'frail' ? 0 : k === 'frail' ? 0 : 1]);
const addMods = (to, m, f = 1) => { for (const k in m) to[k] = (to[k] || 0) + m[k] * f; return to; };

/* the five attributes, two of them for every level */
const ATTR = {
  str: { n: 'Strength', i: 'fist', col: '#ee6a4a', tx: 'Hits harder up close.', per: { mel: 2.2 } },
  agi: { n: 'Agility', i: 'boot', col: '#8fdc5a', tx: 'Arrows and daggers bite, blows miss you.', per: { ran: 2.2, acc: 0.5, dodge: 0.45, crit: 0.3 } },
  tou: { n: 'Toughness', i: 'heart', col: '#e0506a', tx: 'More health, wounds close faster.', per: { hpp: 2.6, reg: 2 } },
  wit: { n: 'Wits', i: 'star', col: '#7ab0ff', tx: 'Stronger spells and healing, more mana.', per: { spl: 2.2, heal: 1.2, mpp: 2.2 } },
  cha: { n: 'Charm', i: 'note', col: '#ffcb3d', tx: 'Pets and friends are stronger, shops cheaper, finds better.', per: { petd: 1.8, peth: 1.8, ald: 1.8, alh: 1.8, sumd: 1.8, price: 0.4, luck: 0.6 } },
};
const ATTRS = Object.keys(ATTR);

/* what damage is made of */
const ELEM = {
  phys: { n: 'physical', col: [1, 1, 1], hue: 'white' }, fire: { n: 'fire', col: [1, 0.62, 0.25], hue: 'fire' }, ice: { n: 'frost', col: [0.62, 0.92, 1], hue: 'ice' }, bolt: { n: 'lightning', col: [1, 0.95, 0.45], hue: 'bolt' },
  pois: { n: 'poison', col: [0.66, 0.95, 0.3], hue: 'acid' }, dark: { n: 'shadow', col: [0.78, 0.5, 1], hue: 'magic' }, holy: { n: 'holy', col: [1, 0.97, 0.72], hue: 'holy' }, arc: { n: 'arcane', col: [0.95, 0.6, 0.95], hue: 'arc' },
};
