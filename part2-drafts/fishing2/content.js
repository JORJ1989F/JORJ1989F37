// Evening Tide - everything the player reads, and the plain facts behind it: fish, lures, goals, signs, pages, places, evenings, script.
// Produced by Jack Orville Rose Jr
export const fill = (s, o = {}) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

// ---------- twelve fish. min: smallest you may keep, in cm. n lives here, cm range, kg = k * cm^3 ----------
export const FISH = [
  { id: 'smelt', name: 'Sand smelt', where: 'The slipway, bridge lamps', best: 'Quill float and ragworm, feathers', size: '3 to 7 inches', min: 0, note: 'A silver sliver that swims in crowds. Everything bigger is here because of it.' },
  { id: 'flounder', name: 'Flounder', where: 'The mudflats, the Loaf', best: 'Rolling lead and lugworm, peeler crab', size: '8 to 18 inches', min: 27, note: 'Starts life upright, then one eye walks across its face and it lies down for good.' },
  { id: 'whiting', name: 'Whiting', where: 'The jetty hole, the sea gate', best: 'Rolling lead and lugworm, feathers', size: '9 to 16 inches', min: 27, note: 'Comes close in after dark. The bite is a rattle, as if it were shaking your hand.' },
  { id: 'mackerel', name: 'Mackerel', where: 'The sea gate, the jetty head on the flood', best: 'Feathers, rubber sandeel', size: '9 to 16 inches', min: 20, note: 'Never stops swimming. If it did, it would drown.' },
  { id: 'garfish', name: 'Garfish', where: 'The sea gate, the edge of the current', best: 'Quill float and ragworm, feathers', size: '16 to 30 inches', min: 38, note: 'A beak with a fish behind it. The bones are bright green, and nobody minds.' },
  { id: 'mullet', name: 'Thick-lipped mullet', where: 'Samphire Creek, the mill race, bridge lamps', best: 'Pinch of bread', size: '12 to 26 inches', min: 34, note: 'Sips like a duchess and fights like a carthorse. It has seen your line already.' },
  { id: 'bass', name: 'Sea bass', where: 'The Loaf on the flood, bridge piers after dark', best: 'Floating needle, rubber sandeel, shallow plug', size: '11 to 31 inches', min: 42, note: 'Hunts where the water is untidy. A big one may be older than your car.' },
  { id: 'pollack', name: 'Pollack', where: 'The old jetty, the moorings', best: 'Rubber sandeel, feathers', size: '10 to 27 inches', min: 30, note: 'Takes on the way up, then turns and dives. The first ten seconds decide it.' },
  { id: 'bream', name: 'Gilthead bream', where: 'Samphire Creek, the Loaf', best: 'Peeler crab, ragworm', size: '9 to 20 inches', min: 27, note: 'Wears a gold bar between its eyes and cracks mussels as you would peanuts.' },
  { id: 'conger', name: 'Conger eel', where: 'Under the old jetty, the mill race', best: 'Peeler crab, rolling lead and lugworm', size: '28 to 65 inches', min: 58, note: 'Lives in a hole and has no wish to leave it. Get its head up quickly.' },
  { id: 'hound', name: 'Smooth-hound', where: 'The Loaf, the sea gate', best: 'Peeler crab', size: '22 to 45 inches', min: 200, note: 'A small, polite shark with teeth like paving. Every one goes back in this river.' },
  { id: 'legend', name: 'The Tollkeeper', where: 'The middle arch, about half way up the flood, after dark', best: 'The miller\'s bell rig', size: 'Longer than the punt is wide, twice over', min: 9999, note: 'A sturgeon. The last one that remembers this river, and the only one with a number.' }
];

// ---------- nine ways to ask ----------
export const LURES = [
  { id: 'float', name: 'Quill float and ragworm', g: 10, hint: 'Let the current carry it past the lamps. When the quill slides away, strike.', depth: 1.5, float: 1, kind: 'bait', worm: 1, need: 0 },
  { id: 'feathers', name: 'String of white feathers', g: 34, hint: 'Let them sink, then lift and drop. Good wherever small silver fish are on the move.', sink: .95, lift: .42, best: .55, kind: 'flash', need: 0 },
  { id: 'lug', name: 'Rolling lead and lugworm', g: 42, hint: 'It rolls along the bottom with the tide. Leave it be, and feel for the tapping.', sink: 1.15, lift: .3, best: .1, kind: 'leger', worm: 1, need: 0 },
  { id: 'sandeel', name: 'Rubber sandeel', g: 22, hint: 'Cast up into the current and wind just faster than the water moves.', sink: .5, lift: .42, best: .75, kind: 'swim', need: 2 },
  { id: 'plug', name: 'Shallow plug', g: 18, hint: 'Never goes deeper than your knee. For skinny water over sand.', sink: -.2, dive: .75, best: .95, kind: 'swim', need: 4 },
  { id: 'bread', name: 'Pinch of bread', g: 6, hint: 'No weight at all. Let it drift past the noses of the mullet and do nothing, beautifully.', depth: .35, float: 1, kind: 'bait', need: 6 },
  { id: 'needle', name: 'Floating needle', g: 20, hint: 'Wind it so slowly that it only draws a crease on the water. A lure for the dark.', float: 1, top: 1, best: .42, kind: 'crease', need: 8 },
  { id: 'crab', name: 'Peeler crab on the bottom', g: 48, hint: 'Lies where you put it. Slow bites, but the big ones follow the smell.', sink: 1.3, lift: .25, best: .05, kind: 'leger', need: 10 },
  { id: 'bell', name: 'The miller\'s bell rig', g: 60, hint: 'A brass bell the size of a thimble, a crab, and patience. It hums when the tide runs.', sink: 1.4, lift: .2, best: .05, kind: 'leger', need: 999 }
];
export const UNLOCKS = [['sandeel', '2 fish'], ['plug', '4 fish'], ['bread', '6 fish'], ['needle', '8 fish'], ['crab', '10 fish'], ['bell', 'Lift the hatch in the tide mill'], ['waders', 'Land a fish over 3 pounds. You can stand a foot deeper.'], ['trace', 'Land a conger. The line will take twice the pull.']];

export const GOALS = [
  ['first', 'Bring one fish to hand'], ['board', 'Read the tide board by the slipway'], ['lamp', 'Land a fish under the bridge lamps'], ['dig', 'Dig six worms on the flats'],
  ['arch', 'Pole the punt through the middle arch'], ['loaf', 'Stand on the Loaf while it is dry'], ['turn', 'Land a fish within half an hour of the turn of the tide'], ['four', 'Land four different kinds'],
  ['flat', 'Feel out a flounder on the bottom'], ['dark', 'Land one after dark with your head torch off'], ['bar', 'Take a bass near the Loaf on the flood'], ['drift', 'Land a fish from the punt while it drifts'],
  ['bread', 'Fool a mullet with bread'], ['big', 'Land a fish over 6 pounds', 'Land a fish over 2.7 kilos'], ['back', 'Put eight fish back'], ['eel', 'Winch a conger out from under the jetty'],
  ['signs', 'Find the four signs of the Tollkeeper'], ['all', 'Meet all eleven kinds'], ['legend', 'Be there when the Tollkeeper comes through']
].map(([id, text, metric]) => ({ id, text, metric }));

export const SIGNS = [
  { id: 'toll', where: 'Middle of the bridge', act: 'Rub the moss off the plate', text: 'A brass toll plate on the parapet. Cart, two pence. Cow, one penny. Scratched below by hand: One fish, nine feet, went under and did not pay. October 1907.' },
  { id: 'tally', where: 'End of the old jetty', act: 'Look at the notched post', text: 'A post with a notch for every big fish. The bass stop at your hip. One notch is above your head, with a small bell cut beside it.' },
  { id: 'plate', where: 'On the Loaf, at low water', act: 'Pick up the bony plate', text: 'A plate of bone lies in the sand, ridged like a little shield. No fish in the book wears armour. It is still wet.' },
  { id: 'hatch', where: 'The tide mill, right bank', act: 'Lift the floor hatch', text: 'Under the mill hatch hangs a brass bell on a hook, wrapped in oilcloth. The label says: Middle arch. Half flood. Full dark. Let him hear it. Then let him go. N. Harrow.' }
];

// ---------- Nell Harrow's notebook, eight pages left where a fisher would look ----------
export const PAGES = [
  { id: 'p1', x: -33.4, z: 11.5, where: 'Tide board, slipway', text: 'Josiah Harrow built the mill in 1791. He said the sea came to work twice a day for nothing, and it would be rude not to give it a job.' },
  { id: 'p2', x: -36.2, z: -20.5, where: 'Foot of the bridge, left bank', text: 'My father lit the bridge lamps every night for thirty years. He said it was for the carts. The smelt came to the light, the bass came to the smelt, and he came to the bass.' },
  { id: 'p3', x: -54, z: -108.6, where: 'Jetty shed', text: 'Never trust the flood. It does not arrive in front of you. It goes round behind you first, quietly, and then it shuts the door.' },
  { id: 'p4', x: 43.4, z: -52, where: 'Right bank, below the bridge', text: 'Tonight I sat on the marsh with the lamp out. Something passed that pushed a wave up both banks. The curlews all stood up. I was nineteen, and I wrote the time down.' },
  { id: 'p5', x: 38.5, z: 40, where: 'Mill door', text: 'The last sack was ground in 1932. The wheel still turned with nothing to do, so I hung a bell on it. On a big tide it rings itself.' },
  { id: 'p6', x: 57, z: -94.5, where: 'Creek stile', text: 'I have had him on the line twice. The first time he left. The second time I put a tag in his fin, number seven, and he waited while I did it. He looked at me as you might look at a clock.' },
  { id: 'p7', x: -47, z: -58, where: 'Bench on the left bank', text: 'A letter came from a man at a lake up country, G.W. He has a pike he cannot catch. I wrote back: neither of us has the problem we think we have.' },
  { id: 'p8', x: -20, z: 64, where: 'Old sluice, upstream', text: 'They tell me he goes to sea for years and comes home by the taste of this one river. If the lamps are out when he comes, will he know it? Somebody keep the lamps lit. N.H.' }
];

export const PLACES = [
  { id: 'slip', name: 'The slipway', x: -31, z: 20, r: 11, fish: 'Smelt, and flounder on the edge', tip: 'Start here. Read the board, then try the float.' },
  { id: 'bridge', name: 'Harrow Bridge', x: 0, z: -34, r: 26, fish: 'Smelt, mullet, bass after dark', tip: 'Small fish gather in the lamplight. Big ones wait just outside it.' },
  { id: 'jetty', name: 'The old jetty', x: -26, z: -112, r: 16, fish: 'Pollack, whiting, conger', tip: 'The deepest hole in the river is off the end.' },
  { id: 'creek', name: 'Samphire Creek', x: 47, z: -104, r: 17, fish: 'Mullet and gilthead bream', tip: 'Good from the first hour of the flood.' },
  { id: 'loaf', name: 'The Loaf', x: 9, z: -170, r: 24, fish: 'Flounder, bass, smooth-hound', tip: 'Walk out at low water. Know when you are walking back.' },
  { id: 'mill', name: 'Harrow\'s tide mill', x: 36, z: 47, r: 15, fish: 'Mullet and conger in the race', tip: 'There is a hatch in the floor.' },
  { id: 'gate', name: 'The sea gate', x: -20, z: -205, r: 28, fish: 'Mackerel, garfish, whiting', tip: 'Reach it with the punt, near slack water.' },
  { id: 'moor', name: 'The moorings', x: 8, z: 6, r: 14, fish: 'Pollack under the hulls', tip: 'Do not let the tide put you on a mooring rope.' }
];

// ---------- eight evenings, then the pattern goes on by itself. age: days since new moon. low: hour of low water ----------
export const EVENINGS = [
  { name: 'Gold and still', age: 13.6, low: 19.35, cover: .34, cirrus: .9, rain: 0, haze: .5, wind: .1, temp: 14, line: 'Clear, hardly a breath, and a big moon coming up behind you.' },
  { name: 'High cloud', age: 15.4, low: 19.9, cover: .46, cirrus: .7, rain: 0, haze: .3, wind: .22, temp: 13, line: 'High cloud, moon a little late. The flood starts just before eight.' },
  { name: 'Soft drizzle', age: 17.2, low: 20.35, cover: .62, cirrus: .4, rain: .62, haze: .8, wind: .2, temp: 12, line: 'Drizzle. The lamps wear halos and nobody else is out.' },
  { name: 'No moon', age: 28.6, low: 19.1, cover: .24, cirrus: .4, rain: 0, haze: .25, wind: .08, temp: 15, line: 'No moon at all. Stir the water after dark and see what it does.' },
  { name: 'Warm fog bank', age: 1.1, low: 19.6, cover: .3, cirrus: .5, rain: 0, haze: 1.7, wind: .05, temp: 14, line: 'Warm air on cold water. The far bank will come and go.' },
  { name: 'Sea breeze', age: 2.8, low: 20.2, cover: .42, cirrus: .8, rain: 0, haze: .35, wind: .5, temp: 11, line: 'A sea breeze, and a thin moon that goes to bed early.' },
  { name: 'Red sky', age: 14.4, low: 19.5, cover: .52, cirrus: 1, rain: 0, haze: .6, wind: .16, temp: 15, line: 'The whole sky is on fire and the biggest tide of the month is behind it.' },
  { name: 'Squalls', age: 27.4, low: 18.85, cover: .6, cirrus: .5, rain: .85, haze: .5, wind: .6, temp: 10, line: 'Squalls off the sea. The turn comes early, so mind the sand.' }
];

// what happens when, measured from low water in hours
export const CLOCK = [
  { id: 'lamps', at: 19.15, text: 'The bridge lamps come on, one after another.', tip: 'Float fish the edge of the light.' },
  { id: 'low', low: 0, text: 'Slack water. For a few minutes the river cannot make up its mind.', tip: 'Best time for the Loaf, the worms and the sea gate.' },
  { id: 'flood', low: .35, text: 'The tide has turned. The boats are swinging to face the sea.', tip: 'Fish begin to run in.' },
  { id: 'run', low: 1.3, text: 'Splashes out by the Loaf. The bass are coming in over the sand.', tip: 'Sandeel or plug near the Loaf.' },
  { id: 'cut', low: 1.75, text: 'The low way to the Loaf is filling. If you are out there, leave now.', tip: 'Walk back before the water behind you is waist deep.' },
  { id: 'toll', low: 2.5, text: 'Half flood. The mill wheel has begun to creak round.', tip: 'After dark the Tollkeeper passes the middle arch about now.' }
];

export const WILD = [
  { id: 'seal', name: 'Grey seal', does: 'Surfaces to watch you. If you play a fish too long nearby, it may take it off your line.' },
  { id: 'oyster', name: 'Oystercatchers', does: 'Feed along the edge of the falling water, step back as it rises, and fly off shouting if you run.' },
  { id: 'crab', name: 'Shore crabs', does: 'Wander the wet mud, then stop, face you, and scuttle sideways to the water.' },
  { id: 'bat', name: 'Water bats', does: 'Hunt under the bridge lamps from dusk and skim the river, leaving small rings.' },
  { id: 'owl', name: 'Barn owl', does: 'Quarters the marsh in slow lines after sunset and turns away from torchlight.' },
  { id: 'geese', name: 'Geese', does: 'Come in from the sea at dusk in long lines, talking all the way.' },
  { id: 'porpoise', name: 'Harbour porpoises', does: 'Follow the fish in past the sea gate on the flood. You hear the breath first.' }
];

export const TEXT = {
  help: 'Hold to load the rod and let go to cast. The tide moves everything, so aim upstream of where you want to be. Watch the water behind you as well as the water in front.',
  narration: {
    start: 'Hold to bend the rod, then let go. The current will do the rest.', evening: 'Evening {n}. {line}', nip: 'Something is knocking. Let it make up its mind.', nipLine: 'A knock on the line. Do not change a thing.', gone: 'The quill has gone. Strike!',
    take: 'That is no weed. Strike!', fight: 'Let it use the tide, then make it pay. Wind when it pauses, give line when it goes.', cover: 'It is making for the woodwork. Lean the rod the other way.', leap: 'Out of the water! Drop the rod tip to it.',
    green: 'Not beaten yet. Give it another run.', bed: 'Lead on the bottom. You have written the depth on your chart.', wait: 'Now let it travel. The tide is fishing for you.', wind: 'Wind slowly. The current adds to every turn.',
    pan: 'Four is enough for any pan.', small: 'Too short to keep. The rule board says {cm}.', never: 'This kind always goes back.', legendKeep: 'You look at the number on the tag. No. Of course not.',
    freed: 'It holds against the current for a moment, then it is only water.', freed2: 'One kick, a cold splash up your sleeve, and it is home.', punt: 'Push off the bottom with the pole. In deep water the pole finds nothing and the river decides.',
    weight: 'The mud weight is down. She swings round and holds.', weigh: 'Weight up. You are part of the tide now.', deep: 'The pole does not reach. You are drifting.', chest: 'That is deep enough. The river is leaning on you.',
    slipA: 'Your boots are lifting. Turn back!', cutoff: 'There is water behind you now. Go back while you can still see the way.', swept: 'The river takes your feet away. A hand gets hold of your collar.',
    rescue: 'Wren Tallis from the oyster beds puts you down on the slipway like a wet parcel. Your catch is gone and so is half an hour.', dig: 'A coil of sand and a small wet hole. Somebody lives here.', dug: 'A fat one. {n} worms in the tin.', missDig: 'Too slow. It went down faster than you.',
    noWorm: 'The worm tin is empty. You bait up with a salted one. They like it half as much.', digWhere: 'Look for coils of sand on the wet flats at low water.', seal: 'A round grey head comes up and looks at your rod with interest.', sealTook: 'The seal has done this before. It leaves you the hook.',
    glow: 'Every ring on the water is lit from inside. The sea has brought its own lamps.', torchOn: 'Head torch on. Handy for you, and a warning to them.', torchOff: 'Torch off. Give your eyes a minute.', bell: 'Far off, one note from the mill bell.', shadow: 'Something very long goes under the lamps, and the light bends round it.',
    tollHere: 'He is under the middle arch. You can feel him in the rope of the current.', tollGone: 'The lamps steady. Whatever it was has gone up river.', board: 'The board has two lines a day: when the sea stops coming, and when it stops leaving.', waders: 'You find the long waders in the shed. You can stand a foot deeper now.',
    trace: 'You tie on the heavy trace. The line will hold about twice as much.', bellRig: 'The bell rig is in your tackle roll.', moorRope: 'You bump a mooring. Nobody saw.'
  },
  ending: [
    'He comes up beside you, longer than anything has a right to be, and lies there breathing.', 'There is a brass tag in the fin, worn almost smooth. Number seven. Harrow\'s Mill.', 'You take the hook out. He does not hurry. He never has.', 'He turns up river, under the lamps, and the mill bell rings by itself. Once, for the toll.'
  ],
  endPanel: { title: 'The toll is paid', body: 'Nell Harrow kept the lamps lit so that he would know his river. She put number seven in his fin in 1931 and never told a soul where to look, except whoever cared enough to lift a hatch. You did. The tag stays with him. The lamps stay on.', last: 'He will be back in a few years. So might you.', button: 'Go on fishing' },
  popups: { cast: '{d} {u} out', castClean: '{d} {u} out, sweetly done', bank: 'That one is in the grass. Winding it back.', slack: 'Slack line, and it was gone.', pulled: 'The hook came away.', snapped: 'Broken off. Loosen the drag a touch.', wood: 'It went round the timbers and left you there.', late: 'It dropped the bait. Strike a beat earlier.', retied: 'New hook on.', kept: 'In the basket. {n} of 4.', best: 'Your best yet', firstOf: 'New in the book', busy: 'Wind in first, then change it.', opened: '{name} added to the tackle roll.', page: 'A page from Nell\'s notebook. {n} of 8.', line: '{name}, {kg}, {cm}' },
  prompts: { load: 'Hold, then let fly', letgo: 'Let it swing', now: 'Now', stop: 'Check the cast', strike: 'Strike', wind: 'Wind in', lift: 'Raise the rod', nudge: 'Give it a nudge', give: 'Give line', stopline: 'Stop the line', net: 'Slide the net under', easier: 'Loosen drag', tighter: 'Tighten drag', free: 'Put it back', keep: 'Into the basket', tackle: 'Tackle roll', swap: 'Another lure', board: 'Read the tide board', punt: 'Step into the punt', out: 'Step out here', drop: 'Drop the mud weight', raise: 'Raise the mud weight', dig: 'Dig here', page: 'Pick up the page', torch: 'Head torch', stay: 'Hands off for now' },
  meters: { strain: 'Strain', out: 'Line off the reel', deep: 'Fishing at', pace: 'Winding', drag: 'Drag set', lure: 'On the hook', worms: 'Worms', legs: 'At your legs', tide: 'Tide', words: ['Loose', 'Light', 'Working', 'Heavy', 'About to go'], paces: ['Crawl', 'Walk', 'Trot', 'Run'], depths: ['Ankle', 'Knee', 'Thigh', 'Waist', 'Too deep'], states: { ebb: 'Going out', low: 'Slack, low', flood: 'Coming in', high: 'Slack, high' } },
  panels: { tackle: 'Tackle roll', shut: 'Opens at {n} fish. You are at {m}.', shutBell: 'Someone at the mill hid this one well.', tied: 'On the line', tie: 'Use this', drag: 'Drag, the pull at which line begins to slip: ', line: 'Line and trace', strong: 'Heavy trace, holds {v}', plain: 'Plain hook length, holds {v}', chart: 'River chart', water: 'River', air: 'Evening air', wind: 'Breeze', sky: 'Weather', moon: 'Moon', pencil: 'Pencil figures', pencilT: 'Your soundings, in {u} at middle tide', ticks: 'Red ticks', ticksT: 'Where you landed something', book: 'Fishing book', tabFish: 'Kinds', tabGoals: 'To do', tabSigns: 'Signs', tabPages: 'Nell\'s pages', unknown: 'Still to meet', unknownL: 'No name in the book', biggest: 'Biggest {kg}, {cm}. {n} landed.', keepMin: 'Keep from {cm}.', signNo: 'Not found yet: {where}.', signLead: 'Something nine feet long uses this river as its front door. Four things here prove it.', signDone: 'You met him, and you sent him home.', pageNo: 'A page is missing. Try: {where}.', table: 'Tide board', tableLead: 'The level moves slowly near high and low water and quickly in the middle. Half the rise comes in the middle two hours.', tLow: 'Low water', tHigh: 'High water', tNow: 'Now', tRange: 'Rise tonight', tCut: 'Leave the Loaf by', tHalf: 'Half flood', tSpring: 'Spring tide. Strong currents.', tMid: 'Middling tide.', next: 'What to expect', endT: 'The mill window goes dark', endB: 'Twenty past eleven. The river is nearly full and the lamps have it to themselves. Stay if you like, or come back on another tide.', eLanded: 'Landed tonight', eKinds: 'Different kinds', eKept: 'In the basket', eBest: 'Best of the night', eBook: 'Kinds in the book', another: 'Another evening', linger: 'Linger' },
  sky: ['Clear', 'Broken cloud', 'Drizzle', 'Fog about'], breeze: ['None', 'Gentle', 'Fresh'], moons: ['New', 'Thin crescent', 'Half', 'Nearly full', 'Full', 'Waning'],
  world: ['HARROW BRIDGE 1788', 'TIDES', 'KEEP: bass 42, flounder 27, bream 27, sturgeon NEVER'],
  settings: { units: ['Measures', 'Pounds and feet', 'Kilos and metres'], pace: ['Evening', 'Runs to twenty past eleven', 'Endless dusk'], bites: ['Appetite', 'Wary', 'As they come', 'Greedy'] },
  save: { note: 'Evening {n}, {time}, {f} landed', best: 'Best catch: {name}, {kg}. {n} of 12 kinds.', none: 'Nothing yet' }
};
