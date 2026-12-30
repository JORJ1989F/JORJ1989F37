// SimPack - Street Sweeper: every kind of dirt and how it answers to water, pressure, speed and suction.
// Produced by Jack Orville Rose Jr
// mix: [dust, litter, mud, grease on the crown, dust and litter in the gutter]. water: how well it lifts at spray off, low, medium, high. press: light, medium, firm.
// kg: weight. wear: on the brooms. clog: how easily it chokes the hose. air: how much it flies when dry. dust, mud: colours. tile: loose cover picture. loose: single pieces
const D = (o) => ({ mix: [.2, .2, 0, .2, .85, .6], water: [.82, 1, 1, .95], press: [.75, 1, 1.12], kg: 1, wear: 1, clog: 1, air: 1, dust: [.13, .112, .088], mud: [.062, .042, .026], wetM: .3, tile: 'street', loose: {}, tip: '', ...o });
export const KINDS = {
  confetti: D({ mix: [.2, .24, 0, .2, .85, .95], tile: 'party', loose: { confetti: 900, streamer: 130, paper: 190, cup: 36, can: 10, leaf: 40 }, tip: 'Light and flat. A little spray stops it dancing away.' }),
  leaves: D({ mix: [.16, .42, 0, .06, .8, 1.25], clog: 1.25, tile: 'leaf', loose: { leaf: 2300, paper: 16, cup: 6 }, tip: 'Deep and wet. Go slowly or the hose chokes.' }),
  veg: D({ mix: [.22, .3, .08, .3, .85, 1], tile: 'veg', loose: { veg: 520, card: 90, paper: 60, cup: 16, can: 10, leaf: 60 }, tip: 'Squashed and sticky. Medium pressure, plenty of spray.', water: [.7, .95, 1.05, 1.05] }),
  mud: D({ mix: [.42, .05, .55, .1, 1.05, .15], wear: 1.25, loose: { paper: 26, card: 26, cup: 14, can: 16, leaf: 90 }, tip: 'Firm brooms and a lot of water, or your tyres carry it off.', water: [.55, .85, 1.05, 1.2] }),
  cups: D({ mix: [.24, .2, 0, .55, .9, .75], loose: { cup: 110, can: 80, bottle: 44, paper: 110, confetti: 200 }, tip: 'Cups and cans roll. Come at them straight.' }),
  gum: D({ mix: [.32, .1, .02, .5, 1.05, .45], loose: { paper: 90, cup: 22, can: 14, leaf: 120 }, tip: 'Old gum needs firm brooms and water, or the hand lance.' }),
  tickets: D({ mix: [.32, .2, 0, .25, 1, .75], tile: 'party', loose: { paper: 240, cup: 36, can: 16, leaf: 90 }, tip: 'Dusty. Dry brooms only move it about.', air: 1.3 }),
  feathers: D({ mix: [.26, .2, 0, .25, .85, .5], tile: 'leaf', air: 1.1, loose: { feather: 220, leaf: 260, paper: 40, cup: 14, can: 8 }, tip: 'Feathers float off if you rush them.' }),
  seed: D({ mix: [.3, .3, 0, .5, .3, .2], tile: 'leaf', loose: { feather: 90, leaf: 240, paper: 24, cup: 8 }, tip: 'Paving. Small sweeper or hand lance only.' }),
  // ---- harbour
  ice: D({ mix: [.12, .5, .1, .4, .5, 1.1], kg: 1.7, tile: 'ice', loose: { card: 60, paper: 26, fishbox: 26, cup: 10 }, dust: [.36, .40, .43], mud: [.10, .11, .115], tip: 'Scales stick when dry. High spray melts the ice and loosens them.', water: [.35, .7, 1, 1.35], wear: .8 }),
  glitter: D({ mix: [.12, .5, 0, .1, .4, .9], tile: 'glitter', loose: { confetti: 700, streamer: 120, paper: 120, balloon: 40, cup: 30 }, tip: 'Glitter clings to wet ground. Sweep it dry and slow.', water: [1.25, .85, .55, .4], air: .5, kg: .7 }),
  salt: D({ mix: [.5, .04, 0, .2, 1.2, .1], kg: 1.6, wear: 2, dust: [.50, .50, .48], loose: { paper: 60, cup: 14, can: 10, leaf: 50 }, tip: 'Salt eats brooms. Light pressure, and high spray simply washes it away.', water: [.6, .8, 1.15, 1.5], press: [1, 1, 1], air: .8 }),
  sawdust: D({ mix: [.55, .08, 0, .08, 1.1, .3], kg: .5, dust: [.40, .27, .14], tile: 'wood', loose: { twig: 160, card: 40, paper: 30, rope: 46 }, tip: 'Flies when dry, turns to paste when soaked. Low spray is right.', water: [.55, 1.2, .85, .5], air: 2.6, clog: 1.1 }),
  weed: D({ mix: [.2, .4, .15, .1, .5, 1.2], kg: 1.8, clog: 1.7, tile: 'weed', loose: { weed: 260, shell: 240, rope: 60, can: 10 }, mud: [.035, .04, .022], tip: 'Weed winds round the brooms. Light pressure, and stop to clear the hose.', press: [1.15, .95, .7] }),
  paint: D({ mix: [.3, .06, .6, .15, .9, .2], mud: [.03, .13, .42], wetM: .12, wear: 1.2, loose: { can: 30, card: 40, paper: 30 }, tip: 'Do not drive through it wet. High spray, firm brooms, or the hand lance.', water: [.2, .5, .95, 1.35], press: [.5, .85, 1.25] }),
  soot: D({ mix: [.55, .3, .1, .3, 1, .7], dust: [.028, .026, .026], mud: [.012, .011, .011], tile: 'party', loose: { firework: 150, paper: 160, stick: 120, streamer: 60 }, tip: 'Soot smears if you flood it. Suction first, water last.', water: [1.15, 1.05, .7, .5], air: 1.8 }),
  sand: D({ mix: [.75, .03, 0, .05, 1.25, .1], kg: 2.6, wear: 1.5, dust: [.46, .36, .22], loose: { shell: 90, paper: 40, cup: 20, weed: 20 }, tip: 'Heavy. It fills the hopper fast, and wet sand is heavier still.', water: [1.1, 1, .75, .55], air: 1.2 }),
  chips: D({ mix: [.35, .12, 0, .45, .4, .2], dust: [.42, .34, .22], tile: 'party', loose: { chipbox: 60, feather: 90, paper: 90, cup: 40, shell: 40 }, tip: 'Paving. Small sweeper or hand lance only.' })
};
export const KINDNAME = { confetti: 'Confetti and flyers', leaves: 'Autumn leaves', veg: 'Market waste', mud: 'Site mud', cups: 'Cups and cans', gum: 'Gum and grit', tickets: 'Tickets and dust', feathers: 'Feathers', seed: 'Birdseed and gum', ice: 'Ice and fish scales', glitter: 'Glitter', salt: 'Road salt', sawdust: 'Sawdust', weed: 'Seaweed', paint: 'Wet paint', soot: 'Firework soot', sand: 'Beach sand', chips: 'Chips and gull mess' };
