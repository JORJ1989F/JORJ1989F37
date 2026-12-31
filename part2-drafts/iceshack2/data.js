// SimPack - Frozen Bay: every word and number the player meets, as plain data. Names in {curly} are filled in while playing.
// Produced by Jack Orville Rose Jr
export const HOUR0 = 21, END = 9.5;                                  // 9:00 pm to 6:30 am
export const TITLE = 'Frozen Bay', HELP = 'The floor under you rises and falls with the tide. Fish the moving water, read the gauge and the pennant, and be on the harbour side of the Long Crack before the wind and the ebb pull together.';

export const MODES = [
  { id: 'night', name: 'One tide', text: 'From 9:00 pm to 6:30 am, about 25 minutes. High water before midnight, then the long fall. Fish, cook, and find out about the old boat.', main: true },
  { id: 'cup', name: 'Harbour Cup', text: 'The same night against six other huts. Only your heaviest fish of each kind counts, so go looking for all of them.' },
  { id: 'still', name: 'Still water', text: 'The moon never sets and the floe never breaks. Tide, tea, and no hurry at all.' }];

export const RIVALS = [
  { name: 'Brynja Moe', hut: [-62, -52, .6], kg: [5, 15], hello: 'Brynja has the door open and no coat on. "Cod are on the flood. When it goes slack, so do they. Go and boil something."' , boat: '"The Annelise? My mother kept a lamp in the window for that boat a whole winter. Never said why."' },
  { name: 'Skipper Ode', hut: [58, 34, -.5], kg: [4, 17], hello: 'Skipper Ode has not looked up from the hole. "Halibut lie flat and think slowly. So do I. Drop it, drag it, wait."', boat: '"Halvard Brenna could read ice like a hymn sheet. A man like that does not lose a boat. He leaves it."' },
  { name: 'The Ferry Crew', hut: [152, -14, 1.2], kg: [6, 16], hello: 'Four people from the ferry and one small stool. "Wolffish under the cliff! Mind your thumbs! Shut the door!"', boat: '"We steer round her every summer. She still sits upright, near enough. Somebody ballasted her with care."' },
  { name: 'Kettil', hut: [-128, 8, -.9], kg: [3, 13], hello: 'Kettil is mending a crab pot with green twine. "Drop it on the kelp side and leave it alone. Pots hate being looked at."', boat: '"There is a cairn on the skerry that was never there in the old days. I do not open things that are not mine."' },
  { name: 'Nan Okkola', hut: [24, 92, 2.4], kg: [4, 14], hello: 'Nan Okkola pours you half a cup without asking. "Eat first. Then fish. Then eat what you fished."', boat: '"He owed the whole quay, dear. We passed a hat in the spring and paid it off by June. We wrote to say so. The letter came back."', story: 'nan' },
  { name: 'Little Maud', hut: [-20, -128, .2], kg: [3, 18], hello: 'Little Maud is six feet tall. "I heard the Long Crack groan at teatime. If it opens like a mouth, you walk away from it. You do not run."', boat: '"My uncle rowed out to look her over once. No hole in her. Not one. So how did she fill?"' }];

// ---------- fish. hrs: appetite every 1.6 hours from 9 pm. dep: metres liked. tide: taste for flood, slack, ebb ----------
export const KINDS = {
  polar: { name: 'Polar cod', cm: [14, 31], k: 7.6e-6, dep: [2.5, 24], off: 3.2, w: 1.35, home: s => .55 + 1.5 * s.berg + .3 * s.weed, hrs: [1, .9, .7, .6, .7, .9, 1.1], tide: [1, .55, .9], like: { bead: 1, shrimp: .8, sabiki: 1.2, pilk: .15, squid: .1, eel: .05, cherry: .3, lantern: .5 }, call: { quiver: 1, still: .4, lift: .3 }, take: { quiver: .8, hold: 1, rise: .6 }, bite: 'tap', pull: .9, stam: .4, run: .35, shy: .3, note: 'Shoals hang under the ice beside the berg, well off the bottom. Tiny hook, tiny shakes. Everything in the bay eats them, you too.' },
  sculpin: { name: 'Shorthorn sculpin', cm: [18, 42], k: 1.75e-5, dep: [2, 13], off: .04, w: 1.0, home: s => .35 + 1.3 * s.weed + .7 * s.rock + .8 * s.wreck, hrs: [.8, .9, 1, 1, .9, .8, .7], tide: [.8, 1, .8], like: { bead: .8, shrimp: 1, sabiki: .5, pilk: .5, squid: .9, eel: .4, cherry: .3, lantern: .6 }, call: { pound: 1, quiver: .5 }, take: { hold: 1, still: 1, pound: .4 }, bite: 'heavy', pull: .85, stam: .45, run: .25, shy: .05, note: 'All mouth and elbows. It sits in the kelp and lets supper walk past. The one fish that likes slack water.' },
  cod: { name: 'Shore cod', cm: [38, 98], k: 9.4e-6, dep: [5, 24], off: .7, w: 1.15, home: s => .8 + .5 * s.weed + .6 * s.wreck + .5 * s.slope * 5, hrs: [1, .9, .8, .8, .9, 1, 1], tide: [1.25, .2, 1], like: { pilk: 1, shrimp: .7, squid: .75, eel: .8, cherry: .7, lantern: .7, sabiki: .3, bead: .15 }, call: { lift: 1, pound: .7 }, take: { lift: .4, hold: 1, rise: .4 }, bite: 'thump', pull: 1.15, stam: 1.0, run: .8, shy: .3, note: 'Rides the moving tide a yard off the bottom. Long lifts, then let it hang. At slack water it might as well be asleep.' },
  redfish: { name: 'Deep redfish', cm: [24, 52], k: 1.45e-5, dep: [15, 44], off: 3.0, w: .95, home: s => .35 + 1.2 * s.deep + .5 * s.berg, hrs: [.7, .9, 1.1, 1.1, 1, .7, .5], tide: [.9, .5, 1], like: { lantern: 1.1, sabiki: .9, shrimp: .8, squid: .7, pilk: .4, cherry: .5, bead: .4, eel: .3 }, call: { still: .8, quiver: .8, lift: .5 }, take: { hold: 1, still: .8, quiver: .5 }, bite: 'tick', pull: 1.0, stam: .6, run: .5, shy: .5, note: 'Red as a lamp and all eyes. Hangs high over deep water after midnight, and comes up to anything that glows.' },
  char: { name: 'Sea char', cm: [32, 72], k: 1.02e-5, dep: [3, 21], off: 4.2, w: .7, home: s => .3 + 1.1 * s.berg + .8 * s.slope * 4, hrs: [1, .8, .5, .4, .6, 1, 1.2], tide: [1.2, .5, .7], like: { cherry: 1.1, pilk: .6, sabiki: .5, shrimp: .6, eel: .5, bead: .3, squid: .2, lantern: .3 }, call: { lift: 1, quiver: .4 }, take: { rise: 1.2, lift: .4, hold: .35 }, bite: 'slam', pull: 1.35, stam: 1.35, run: 1.4, shy: .5, note: 'Cruises just under the ice with the flood. Keep the lure high and moving. If it follows, reel. It cannot leave a runaway alone.' },
  wolf: { name: 'Spotted wolffish', cm: [54, 118], k: 8.4e-6, dep: [9, 34], off: .06, w: .62, home: s => .08 + 1.8 * s.rock, hrs: [.7, .8, 1, 1.1, 1, .8, .6], tide: [.7, .9, 1], like: { squid: 1.1, shrimp: .8, eel: .7, lantern: .5, pilk: .3, cherry: .1, bead: .05, sabiki: .1 }, call: { pound: 1.2, lift: .3 }, take: { hold: 1, still: .9, pound: .5 }, bite: 'heavy', pull: 1.25, stam: 1.25, run: .5, shy: .1, note: 'Lives in the boulders under the cliff and cracks mussels for a living. Knock on the bottom like a visitor. Watch your thumbs.' },
  halibut: { name: 'Halibut', cm: [58, 142], k: 1.12e-5, dep: [20, 48], off: .05, w: .5, home: s => .1 + 1.5 * s.deep, hrs: [.4, .5, .8, 1, 1.1, 1, .7], tide: [.6, .15, 1.4], like: { eel: 1.1, squid: .9, pilk: .7, lantern: .4, shrimp: .3, cherry: .2, sabiki: .05, bead: .02 }, call: { lift: .9, pound: .9 }, take: { hold: 1, still: .7, rise: .5 }, bite: 'run', pull: 1.35, stam: 1.7, run: 1.3, shy: .35, note: 'A barn door with opinions. The Drop, on the falling tide, with something long that drags on the bottom.' },
  master: { name: 'The Harbour Master', cm: [148, 148], k: 9.9e-6, dep: [26, 48], off: .9, w: 0, home: () => 0, hrs: [0, 0, .1, .6, 1, 1, .3], tide: [.1, .1, 1], like: { eel: 1, squid: .85, pilk: .4, lantern: .3 }, call: { lift: .8, pound: 1 }, take: { hold: 1, rise: .6 }, bite: 'heavy', pull: 1.02, stam: 2.5, run: 1.2, shy: .3, note: 'A cod as long as a door, with a brass tag in its jaw. The Drop, when the ebb runs hardest, on something big.' } };
export const ORDER = ['polar', 'sculpin', 'cod', 'redfish', 'char', 'wolf', 'halibut', 'master'], LEGEND = 'master', LEGEND_HINT = 'Something with a tag';

export const LURES = [
  { id: 'pilk', name: 'Silver pilk', g: 14, note: 'A slim bar of pewter. Long lift, long fall, wait.' },
  { id: 'bead', name: 'Glass bead fly', g: 2, note: 'Three beads and a feather. Shiver it.' },
  { id: 'shrimp', name: 'Peeled shrimp', g: 5, note: 'Plain bait on a plain hook. It smells like home.' },
  { id: 'lantern', name: 'Little lantern jig', g: 7, note: 'Drinks light from the oil lamp and gives it back in the dark.' },
  { id: 'cherry', name: 'Cherry wobbler', g: 6, need: 3, note: 'Red, light, and restless. Fish it high and keep it moving.' },
  { id: 'sabiki', name: 'Feather string', g: 8, need: 6, note: 'Five small feathers on one line. For shoals.' },
  { id: 'squid', name: 'Pink squid skirt', g: 11, need: 10, note: 'Rubber legs over a lead head. Knock on the rocks with it.' },
  { id: 'eel', name: 'Long black eel', g: 18, need: 14, note: 'As long as your arm. Drag it for something that lies flat.' }];
export const LINES = [{ need: 0, name: 'Tarred twine', test: 30 }, { need: 8, name: 'Waxed line', test: 42, text: 'You wind on waxed line' }, { need: 16, name: 'Braided cod line', test: 60, text: 'You wind on braided cod line' }];

// ---------- places ----------
export const SPOTS = [
  { id: 'home', name: 'The Shelf', x: 0, z: 0, note: 'A long sandy shelf in 28 feet. Cod cross it on every moving tide. Your hut starts here.' },
  { id: 'kelp', name: 'Kelp Skerry', x: -150, z: 52, note: 'Brown kelp in 14 feet beside a rock with a cairn on it. Sculpin, small cod, and the best crab ground.' },
  { id: 'stairs', name: 'Cliff Stairs', x: 206, z: -40, note: 'The cliff goes on down under water in steps to 50 feet. Boulders, mussels, wolffish. The race keeps the ice thin.' },
  { id: 'berg', name: 'The Cathedral', x: -92, z: -96, note: 'A blue iceberg stuck fast in 62 feet. Polar cod shelter against it and sea char hunt the shoals.' },
  { id: 'boat', name: 'Annelise Bank', x: 104, z: -84, note: 'The old boat sits on a mud bank. Twenty feet beside her, and things have fallen overboard.' },
  { id: 'drop', name: 'The Drop', x: 28, z: -258, note: 'Beyond the Long Crack the bottom falls to 130 feet. Halibut, redfish, and one very old cod. Mind the wind.' }];
export const WHERE = [
  { place: 'Inside the hut', what: 'Light the stove, boil the kettle, cook, trim the lamp, call the harbour, sleep an hour', tip: 'Shut the damper halfway once it roars.' },
  { place: 'The well in the floor', what: 'Drill the hole, sit and fish, look under the ice', tip: 'Fish the moving tide. Cook at slack water.' },
  { place: 'Round the hut', what: 'Read the tide gauge and the pennant, stack snow blocks, bring in driftwood', tip: 'Two readings tell you more than one.' },
  { place: 'The Shelf', what: 'Cod on the flood and the ebb', tip: 'Long lifts a yard off the bottom.' },
  { place: 'Kelp Skerry', what: 'Crab pots, sculpin, the cairn', tip: 'Leave a pot at least half an hour.' },
  { place: 'Cliff Stairs', what: 'Wolffish and thin ice', tip: 'Use the pike every few steps.' },
  { place: 'The Cathedral', what: 'Polar cod and sea char', tip: 'Fish half way up, not on the bottom.' },
  { place: 'Annelise Bank', what: 'The old boat', tip: 'Step aboard near high water. Look under her near low water.' },
  { place: 'The Long Crack', what: 'Cross to the outer ice', tip: 'Closed at high water, a yard wide at low. Bring the plank.' },
  { place: 'The Drop', what: 'Halibut, the longline, The Harbour Master', tip: 'Come home before the pennant stands straight out to sea.' }];

// ---------- things to collect ----------
export const MOMENTS = [
  ['halo', 'A ring round the moon', 'The great ring and its two side lights, high and clear'],
  ['pillars', 'Harbour on stilts', 'The lamps of the harbour standing in tall columns of light'],
  ['berg', 'Blue Cathedral', 'The grounded iceberg, close enough to hear it tick'],
  ['seal', 'Whiskers', 'The seal, up for a breath at its hole'],
  ['raven', 'The thief', 'The raven on the ice, thinking about your fish'],
  ['hare', 'White on white', 'The hare that only moves when you do'],
  ['whale', 'Breath in the black water', 'White whales rolling along the edge of the ice'],
  ['boat', 'Annelise by moonlight', 'The old boat, whole, from bow to stern'],
  ['guest', 'Green visitor', 'The rare night the northern lights drop in, for a minute or two']];
export const ANIMALS = [
  { id: 'seal', name: 'Ringed seal', does: 'Keeps a breathing hole near your hut. Comes up every few minutes, looks, breathes and sinks. Fish keep away while it is about.', tip: 'Stand still. It hears boots.' },
  { id: 'raven', name: 'Raven', does: 'Lands by fish left on the ice, walks round them, and takes one. Leaves for shore an hour before the ice breaks.', tip: 'Bring fish in, or watch the raven instead of the sky.' },
  { id: 'hare', name: 'Arctic hare', does: 'Grazes the snow near the skerry and the shore. Freezes when you move and bolts when you are close.', tip: 'Walk, stop, walk.' },
  { id: 'whale', name: 'White whales', does: 'Follow the open water along the ice edge on the falling tide. You hear them breathe before you see them.', tip: 'Go to the edge, not over it.' }];
export const FOOD = [
  { id: 'chowder', name: 'Harbour chowder', put: 'Make chowder', need: 'one fish', start: 'Fish, potatoes, milk and a lump of butter. Stir it before it catches.', mid: 'Stir the chowder', done: 'Thick, hot and peppery. You scrape the pot.', warm: .10, eat: .5 },
  { id: 'crab', name: 'Crab in sea water', put: 'Boil a crab', need: 'one crab', start: 'Sea water from the hole, and in goes the crab. Turn it when the shell goes red.', mid: 'Turn the crab', done: 'You crack the legs with the pliers. Sweet as anything on land.', warm: .07, eat: .5 },
  { id: 'bread', name: 'Griddle bread', put: 'Bake griddle bread', need: 'a ball of dough', start: 'Flour, salt, water. Pressed flat on the hot plate. Flip it when it blisters.', mid: 'Flip the bread', done: 'Black spots, soft inside, butter running down your wrist.', warm: .06, eat: .35 }];
export const CATCHES = [
  { id: 'pot', name: 'Crab pot', what: 'Folds flat to go down a hole and springs open on the bottom. Best in the kelp, better the longer you leave it.' },
  { id: 'line', name: 'Longline', what: 'A line of twelve baited hooks pushed under the ice from one hole to another with a sliding board. Best over the drop, best on a running tide.' }];

export const PEOPLE = [
  { id: 'signe', name: 'Signe', role: 'Harbour radio, night desk' }, { id: 'peder', name: 'Peder', role: 'Keeper of the outer light, gives the wind' }, { id: 'ruut', name: 'Ruut', role: 'Mate on the ice tug, gives the tide and the cracks' }, { id: 'halvard', name: 'Halvard Brenna', role: 'Skipper of the Annelise' }, { id: 'oda', name: 'Oda Brenna', role: 'His wife, who kept the accounts' }];
export const RADIO = {
  tide: 'Ruut on the ice tug: "High water {high}, low water {low}. Book times. The bay has not read the book."',
  crack: 'Ruut on the ice tug: "Long Crack is {width} across just now. {advice}"',
  crackOk: 'You could step over it.', crackPlank: 'You would want a plank.', crackNo: 'Nobody is crossing that.',
  wind: 'Peder at the outer light: "Wind {dir}, {force}. {next}"',
  windNext: 'Off the land and strong, some time around {time}. That is the one that breaks things loose.', windGone: 'The worst of it has gone through.', windCalm: 'I can hear my own clock.',
  fish: 'Signe at the harbour: "They tell me the fish will be moving around {time}. They tell me all sorts of things."', fishEnd: 'Signe at the harbour: "The boats are switching their lamps off. Nearly morning."',
  sky: 'Peder at the outer light: "Ice crystals coming down about {time}. Rings and pillars, if you like that sort of thing. I do."',
  guest: 'Peder at the outer light: "Look north for a minute. Go on. You will not see that every week."',
  loose: 'Ruut on the ice tug, quite calm: "All huts. The outer ice is moving. If you are past the Long Crack, come in now. Leave the fish."',
  gone: 'Ruut: "It has let go. Everyone inside the Long Crack is fine. Everyone else, light your lamp and stay put."' };

// ---------- the story of the Annelise. need: tide 'high', 'low' or '' ----------
export const STORY = [
  { id: 'stern', title: 'The name', where: 'The stern of the old boat', need: '', prompt: 'Rub the frost off the stern', text: 'White letters under the frost. ANNELISE. On the radio Signe says, "Did it say Annelise? No reason. Somebody was asking."' },
  { id: 'door', title: 'The door frame', where: 'Wheelhouse, near high water', need: 'high', prompt: 'Look at the door frame', text: 'Pencil marks up the frame. Signe, 9. Signe, 11. Signe, 14 and a half, done standing on tiptoe. Then no more marks.' },
  { id: 'log', title: 'The last page', where: 'Wheelhouse, near high water', need: 'high', prompt: 'Read the boat\'s log', text: 'The last entry, thirty-one winters old. "Feb 9. Ice took us in at noon. Fish poor again. The bank comes Monday. It will not find a boat it can sell. H.B."' },
  { id: 'letter', title: 'Oda\'s list', where: 'The bunk, near high water', need: 'high', prompt: 'Lift the mattress', text: 'A list in a tidy hand. Net loft, 400. Fuel, 1,150. Nan Okkola, eggs, all winter. At the bottom: "We cannot look any of them in the face. Better if they think we lost her."' },
  { id: 'bell', title: 'The bell', where: 'Annelise Bank, on the bottom', need: '', prompt: '', text: 'It does not fight. It just comes. A brass bell, green all over, with the name still in it. The bracket on the wheelhouse has been empty all these years.' },
  { id: 'cairn', title: 'The tin in the cairn', where: 'Kelp Skerry', need: '', prompt: 'Move the top stone', text: 'A biscuit tin with a paper in it. Forty-one names, and beside each one the word "paid". Under them: "Halvard. Nobody here is owed anything. Come home when you like. The quay."' },
  { id: 'nan', title: 'What Nan said', where: 'Nan Okkola\'s hut', need: '', prompt: '', text: 'They passed a hat in the spring and paid every bill. The letter to say so came back unopened. So the Brennas never knew.' },
  { id: 'cock', title: 'The open valve', where: 'Under the boat, near low water', need: 'low', prompt: 'Look under the hull', text: 'A sea valve, wide open, tied with red wool. No hole in her at all. He let the water in himself, gently, so she would sit down on the mud and wait.' },
  { id: 'signe', title: 'The night desk', where: 'Call the harbour', need: '', prompt: 'Tell Signe what you found', text: 'A long quiet on the radio. "I came back eleven years ago," says Signe. "I took the night desk because you can see her from the window. I never told anyone my last name."' }];
export const STORY_END = { prompt: 'Close the valve', wait: 'You turn the wheel shut and tie it with the same red wool. The rest is up to the tide.', need: 'Low water, with every page found.',
  lines: ['The next high water is the biggest of the winter.', 'By noon the whole quay is out on the ice with pumps, soup and opinions.', 'She groans. She shivers all over. Then the old Annelise stands up straight.', 'An old man in a good coat has come in on the morning bus. Nan Okkola takes his arm before he can say sorry.', 'Signe hangs the bell. "Is she dry, Papa?" He puts his hand on the hull. "Dry enough," he says.'],
  after: 'There is a lamp in the wheelhouse now, and smoke from the little chimney. Somebody waves.' };
export const HINTS = { stern: 'Go and see which boat that is.', door: 'Step aboard near high water.', log: 'There may be a log in the wheelhouse.', letter: 'Look at the bunk in the wheelhouse.', bell: 'The bell bracket is empty. Try the bottom beside her.', cairn: 'Kettil says the cairn on the skerry is new.', nan: 'Someone from the quay must remember. Knock on doors.', cock: 'Look under the hull near low water.', signe: 'Call the harbour and tell Signe.', end: 'Close the valve near low water.' };

// ---------- goals ----------
export const GOALS = {
  first: [['stove', 'Get the stove going'], ['gauge', 'Read the tide gauge outside'], ['drill', 'Open the well and drill through']],
  night: [['fish', 'Catch something on the moving tide'], ['pot', 'Drop a crab pot, and lift it later'], ['line', 'Run the longline between two holes'], ['boat', 'Find out about the old boat'], ['in', 'Be inside the Long Crack when it opens']],
  cup: [['weigh', 'Weigh in at 6:30 am'], ['kinds', 'Land five different kinds'], ['line', 'Run the longline between two holes'], ['cook', 'Eat something hot'], ['in', 'Be inside the Long Crack when it opens']],
  still: [['ring', 'Photograph the ring round the moon'], ['kinds', 'Land five different kinds'], ['pot', 'Drop a crab pot, and lift it later'], ['cook', 'Eat something hot']] };

export const EVENTS = [
  { at: '9:00 pm', what: 'You reach the hut on the rising tide. The cracks are closing.', kind: 'Fixed', do: 'Light the stove, read the gauge, drill.' },
  { at: '9:20 to 10:40 pm', what: 'The seal comes up at its hole for the first time.', kind: 'Random time', do: 'Stand still with the camera.' },
  { at: 'About 11:20 pm', what: 'High water. Everything goes slack for the best part of an hour.', kind: 'Moves by half an hour either way', do: 'Step aboard the old boat, or cook.' },
  { at: 'Around midnight', what: 'Ice crystals. The ring round the moon and the pillars over the harbour.', kind: 'Random time', do: 'Two photos in one go.' },
  { at: '12:30 am', what: 'The ebb starts to run. Cod wake up, halibut start to feed.', kind: 'Follows the tide', do: 'Cross to The Drop with the plank.' },
  { at: 'Once, for about two minutes', what: 'The northern lights look in over the harbour. Some nights they do not.', kind: 'Rare', do: 'Peder calls it on the radio.' },
  { at: '1:30 to 3:30 am', what: 'White whales pass along the edge of the ice.', kind: 'Random time', do: 'Listen for the breath.' },
  { at: 'Forty minutes before the break', what: 'The wind swings off the land. The raven flies ashore.', kind: 'Follows the wind', do: 'Pull the lines and start for home.' },
  { at: '2:40 to 4:20 am', what: 'The outer ice breaks loose along the Long Crack.', kind: 'Random time', do: 'Be inside it.' },
  { at: 'About 3:15 am on', what: 'The hull of the Annelise stands clear of the ice.', kind: 'Follows the tide', do: 'Look under her.' },
  { at: '5:30 to 6:30 am', what: 'Low water. The moon stands on a pillar of its own, and the day comes up behind the harbour.', kind: 'Fixed', do: 'Last fish, last photo, weigh in.' }];
export const DAYS = [
  { day: 1, mode: 'One tide', step: 'Light the stove, read the gauge, drill the well', tip: 'Tarry kindling first, driftwood after.' },
  { day: 1, mode: 'One tide', step: 'Jig cod with the silver pilk until slack water', tip: 'Lift, let it fall, count to three.' },
  { day: 1, mode: 'One tide', step: 'Kick over to the old boat and step aboard near high water', tip: 'Three pages of the story are in the wheelhouse.' },
  { day: 1, mode: 'One tide', step: 'Photograph the ring and the pillars around midnight', tip: 'Face the moon, then turn round.' },
  { day: 1, mode: 'One tide', step: 'Drop a pot at Kelp Skerry and open the cairn', tip: 'Leave the pot half an hour or more.' },
  { day: 1, mode: 'One tide', step: 'Make chowder and tea', tip: 'Stir it once, before it catches.' },
  { day: 1, mode: 'One tide', step: 'Look under the hull near low water', tip: 'After about 3:15 am.' },
  { day: 2, mode: 'One tide', step: 'Tow the hut to The Cathedral for sea char', tip: 'High in the water, always moving.' },
  { day: 2, mode: 'One tide', step: 'Cross the Long Crack, set the longline at The Drop, be back by half past two', tip: 'Watch the pennant.' },
  { day: 3, mode: 'Harbour Cup', step: 'One good fish of every kind beats ten good cod', tip: 'Brynja, Skipper Ode, the Ferry Crew, Kettil, Nan and Little Maud.' },
  { day: 3, mode: 'Harbour Cup', step: 'Wolffish at Cliff Stairs with the pink squid', tip: 'Ten fish open it.' },
  { day: 4, mode: 'One tide', step: 'The long black eel at The Drop on the hardest ebb', tip: 'The Harbour Master, between 1 and 4 am.' },
  { day: 5, mode: 'Still water', step: 'Wait for the whales, the hare and the green visitor', tip: 'No clock to beat.' }];
export const FEATURES = [
  ['Modes', 'One tide', '9:00 pm to 6:30 am, about 25 minutes, with the story of the Annelise.'], ['Modes', 'Harbour Cup', 'Your heaviest fish of each kind against six named huts.'], ['Modes', 'Still water', 'No dawn, no break-up, a slow warm night.'],
  ['The bay', 'A living tide', 'The ice rises and falls. The gauge, the boat, the berg and the shore all show it.'], ['The bay', 'The Long Crack', 'Opens as the tide falls. Step over it, bridge it with the plank, or stay out.'], ['The bay', 'The break-up', 'An offshore wind on the ebb takes the outer ice to sea, with or without you.'],
  ['Fishing', 'Eight sea fish', 'Each one feeds on its own part of the tide. The Harbour Master only on the hardest ebb.'], ['Fishing', 'Eight lures', 'Four to start, four more after 3, 6, 10 and 14 fish.'], ['Fishing', 'Crab pots and a longline', 'Set them, leave them, come back.'],
  ['The hut', 'A round-roofed hut', 'Green enamel stove, oil lamp, kettle, chowder pot, bunk and radio.'], ['Travel', 'Kick sled and tracked carrier', 'Kick in rhythm and glide. Or go slowly with the hut behind you.'],
  ['Sky', 'Moon ring and light pillars', 'Ice crystals bend the moonlight. Once in a while the northern lights visit.'], ['Animals', 'Seal, raven, hare and white whales', 'They all know the ice better than you do.'], ['Story', 'The Annelise', 'Nine pages, one valve, and an ending at high water.']];
