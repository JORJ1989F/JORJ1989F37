// The Grand Marlin - every word the player reads: places, finds, people, signs and the question of who warned the guests. All of it is made up.
// Produced by Jack Orville Rose Jr
export const TITLE = 'The Grand Marlin';
export const HELP = 'The Grand Marlin slid into Corrant Bay ninety years ago, and all 212 people got out first. Photograph the hotel, bring up what they left, and work out who warned them. Tie a line before you go inside, watch the current, and always come up slowly.';

// photographs: name, where to look, then, now
export const PHOTOS = {
  fountain: ['The marlin fountain', 'Middle of the garden', 'The bronze marlin was the first thing guests saw. Everyone patted its nose for luck.', 'Its nose is still the shiniest part of the whole bay.'],
  pool: ['The swimming pool', 'East side of the garden', 'Opened by a champion diver who hit the water flat and blamed the wind.', 'Still full. The board points at a shoal of grunts.'],
  chairs: ['The deck chairs', 'Beside the pool', 'Sixpence for the day. The front row was taken by nine each morning.', 'Eleven frames in a line, all facing where the sun used to come up.'],
  bandstand: ['The bandstand', 'West side of the garden', 'Two concerts on Sundays, three if the second one went well.', 'The roof has kept its curls. Fish wait in the shade like an audience.'],
  palmhouse: ['The palm house', 'East end of the garden', 'Bananas grew here once. There were four, and they were served at a dinner.', 'Iron ribs, a little glass, and soft coral where the ferns were.'],
  funicular: ['The funicular car', 'On the track, below the hotel', 'It carried forty people up the hill in three minutes, or sixty when it had to.', 'Stopped with its door open, as if someone had only just stepped out.'],
  facade: ['The front of the hotel', 'From the drive', 'Ninety-six rooms, each with a view of the sea.', 'Ninety-six rooms, each with a closer view of the sea.'],
  revolving: ['The revolving door', 'Front steps', 'On the last night the porter took one leaf out, so people could walk through three at a time.', 'Three leaves of glass. The gap is where everybody left.'],
  chandelier: ['The chandelier', 'Lobby, under the high ceiling', 'Eight hundred crystal drops, washed by hand in the first week of March.', 'It hangs straight. It is the hotel that leans.'],
  desk: ['The front desk', 'Lobby', 'A key for every guest, and a kind word for the ones who had lost theirs.', 'Ninety-six pigeonholes. Shrimps live in the top row.'],
  stairs: ['The grand staircase', 'Lobby', 'Made wide enough for two ball gowns to pass without a word being said.', 'The carpet rods are still in place. The carpet left on its own.'],
  lift: ['The lift', 'Behind the staircase', 'Mirrors on three walls, and an attendant who never once looked in them.', 'The gate is open and the hatch in the roof is off.'],
  ballroom: ['The ballroom', 'East wing', 'The floor was sprung on horsehair. People said it danced back.', 'A floor like a slow hill, and a mirror ball waiting for a light.'],
  piano: ["The band's corner", 'Ballroom stage', 'Leo Santry and his Eight finished the tune before they packed up.', 'The grand piano slid as far as the wall, and stayed.'],
  kitchen: ['The kitchen', 'West wing', 'Eleven cooks, forty copper pans and one stool, which belonged to Mrs Oake.', 'Pans still on their hooks. Every one of them shows you how far the hotel leans.'],
  corridor: ['The shoes on the second floor', 'Second floor corridor', 'Guests left their shoes out at night to be polished.', 'Most people went up the hill in slippers. Their shoes are still waiting.'],
  room214: ['Room 214', 'Second floor, east end', 'The guest said she was here for the bathing. She never once got wet.', 'A bed, a trunk, and pencil marks on the wall, one for each day.'],
  exchange: ['The telephone exchange', 'Top of the lift shaft', 'Ninety-six wires came up here to one chair and one pair of hands.', 'Half the room is dry. The chair is pushed back from the desk.'],
  sign: ['The letters on the roof', 'Roof of the hotel', 'Lit red at dusk. Fishermen steered home by it and never mentioned it to the manager.', 'Two letters have dropped off. The rest hold sea fans.'],
  legs: ['Under the pier', 'East of the hotel, going down', 'Couples met here because it was the only place out of the wind.', 'It is still the only place out of the current.'],
  fortune: ['The fortune machine', 'Pier pavilion', 'For one token Madame Oceane moved her hand and told you what you hoped.', 'Her hand is raised. She seems to be saying stop.'],
  roundabout: ['The roundabout', 'Halfway along the pier', 'A swan, a snail, a whale and two seahorses. The whale had the longest queue.', 'The whale has the longest queue still. They are all wrasse.'],
  seaplane: ['The seaplane', 'The dock, deep', 'Twice a day to the city, eight seats, bring your own cotton wool for the engine.', 'One wing on the sand, one held up as if to wave.'],
  hangar: ['The hangar', 'The dock, deep', 'The doors were painted by the pilot, who ran out of blue.', 'Two thirds blue, then rust. The tools hang in order of size.']
};
export const FINDS = {
  trowel: ["A gardener's trowel", 'Palm house', '"The fish pond emptied like a bath on Saturday. Ten carp in a bucket, and a crack I could put my arm down. I told Mr Vane at six." T. Renn, head gardener'],
  baton: ["A conductor's baton", 'Bandstand', 'Leo Santry tapped it three times at ten past one and told the band to carry on playing, but on the hill. Nobody asked him why.'],
  cap: ['A bathing cap', 'The swimming pool', 'Yellow rubber, with a strap. The pool was shut on the last Saturday because all the water had gone to one end.'],
  novel: ['A novel in oilcloth', 'Deck chairs', 'A murder story, with the corner of page 298 turned down. The book has 302 pages.'],
  mug: ['A cocoa mug', 'Top of the garden', 'They poured 212 on the hill. One was left standing at the end, so the whole crowd was counted again until somebody ran up out of the dark and took it.'],
  register: ['The guest register', 'Front desk', 'Rooms, names, home towns. Room 214 is signed "Miss Smith, here for the bathing", with the ink pressed right through the page.'],
  liftbook: ["The lift attendant's book", 'The lift', '"11 pm. Scrapes on the left between one and two. My lift is straight, so it must be the hotel." B. Quill'],
  menu: ['A dinner menu', 'Dining room', 'Clear soup, sole, lemon ice. In the margin someone has drawn a soup plate, with the soup well up one side.'],
  ladle: ["The cook's ladle", 'Kitchen', '"There was no fire in my kitchen. The telephone asked for cocoa for two hundred, up on the hill, at ten past one in the morning. So I made it." D. Oake, cook'],
  brush: ['A shoe brush', 'Second floor corridor', 'The night porter had done nine pairs when the telephones began to ring, one room after another, all the way along.'],
  level: ['A spirit level', 'Room 214', '"Day six. Two degrees since Monday. I have told the manager and written to the mayor. Tomorrow I shall go and stand on his desk." Dr H. Lund'],
  ticket: ['A seaplane ticket', 'The hangar', 'Dr Lund, one seat to the city, four o\'clock on Saturday. She was on the mayor\'s doorstep all that night, still ringing his bell when the hotel went.'],
  letter: ["The manager's letter", "Manager's office", '"They gave me a medal for it. I was asleep on the pier until ten to two. Somebody rang those rooms, and it was not me." C. Vane'],
  log: ['The night log', 'Telephone exchange', '"1.05, room 101. 2.11, room 332. Nobody left to ring. There is no fire, I made it up. I will say sorry on Monday." O. Farrant, night exchange'],
  shoes: ['Silver dancing shoes', 'Ballroom', 'Size four. She walked up the hill in her stockings and said afterwards that it was the best part of the evening.'],
  photo: ['A honeymoon photograph', 'Room 203', 'Two people on the front steps, laughing at the wrong moment. On the back: "We shall come every year." They did, by boat.'],
  tokens: ['A bag of pier tokens', 'The roundabout', 'One token, one ride. The roundabout man gave the whole bag away on the last afternoon, then rode the whale himself.'],
  card: ['A fortune card', 'Pier pavilion', '"You will make a journey by night and lose nothing that matters." It is printed on every card in the box.'],
  goggles: ["The pilot's goggles", 'The seaplane', '"I turned the landing lamp on the hill path so they could see their feet. It lasted till ten past two, and so did they." I. Calder, pilot'],
  gloves: ["The brakeman's gloves", 'Funicular car', '"Eleven trips up. I held the last car four minutes for one more passenger. She came down the steps with a headset still round her neck." B. Quill']
};
export const WILD = { fusi: 'Blue fusiliers', grunt: 'Yellow grunts', turtle: 'Duchess, the green turtle', octo: 'The octopus in the stockpot', manta: 'A manta ray', dolphin: 'The bay dolphins', horse: 'A seahorse' };
export const KEYS = { ball: ["the bandleader's key", 'Bandstand'], office: ["the manager's keys", 'Pier pavilion'], exchange: ['the key on a blue ribbon', 'Funicular car'], hangar: ["the pilot's key", 'Room 214'] };
export const LOCKS = {
  ball: ['Unlock the ballroom', 'The ballroom is locked. The bandleader had a key, and the band also played in the garden.'],
  office: ["Unlock the manager's office", 'Locked. The manager took his keys down to the pier that night.'],
  exchange: ['Unlock the telephone exchange', 'Locked. Whoever left last took the key up the hill with them.'],
  hangar: ['Unlock the hangar', 'Locked. The pilot had a room on the second floor.']
};
// heavy things for the air bag: name, kilos in water, up 'boat' (goes to the surface) or 'aside' (clears a way), what happens
export const LIFTS = {
  beam: { name: 'The fallen beam', kg: 38, to: 'aside', where: 'Kitchen passage', text: 'The way into the kitchen is clear.' },
  urn: { name: 'The stone urn', kg: 46, to: 'aside', where: 'Funicular car', text: 'The door of the car slides free.' },
  prop: { name: 'The spare propeller', kg: 64, to: 'boat', where: 'The dock', text: 'The crew has it on deck. Two blades, still in balance.' },
  marlin: { name: 'The bronze marlin', kg: 118, to: 'boat', where: 'The marlin fountain', text: 'The bronze marlin breaks the surface, the right way up, as if it had been waiting for the word.' }
};
export const SHOP = [
  { id: 'reel', name: 'Line and reel', steps: [['Pocket reel, 45 m', 0], ['Wreck reel, 90 m', 40], ['Long reel, 160 m', 110]], text: 'More line lets you go further from the door and still find it again.' },
  { id: 'bag', name: 'Air bag', steps: [['Small bag, lifts 50 kg', 0], ['Big bag, lifts 130 kg', 90]], text: 'Fill it from your own tank. Air grows as it rises, so let some out on the way.' },
  { id: 'fins', name: 'Fins', steps: [['Travel fins', 0], ['Long blade fins', 70]], text: 'More push for the same breath. You will want it when the tide runs.' },
  { id: 'gas', name: 'Breathing set', steps: [['11 litre cylinder', 0], ['Pair of side cylinders', 80], ['Rebreather', 210]], text: 'The rebreather cleans the air you breathe out and uses it again. No bubbles, no noise, and animals come closer.' },
  { id: 'lamp', name: 'Lamp', steps: [['Hand lamp', 0], ['Wide reef lamp', 50]], text: 'A broad, soft light that fills a room. Brings the reds back.' },
  { id: 'camera', name: 'Camera', steps: [['Housed camera, one strobe', 0], ['Glass dome and two strobes', 80]], text: 'Gets the whole ballroom in, and lights it.' },
  { id: 'course', name: 'Training', steps: [['Reef diver, to 28 m', 0], ['Wreck diver, to 40 m', 100]], text: 'Opens the dock. You stay calmer in tight places, and use less air there.' }
];
export const SITES = [
  { id: 'garden', name: 'The garden', x: -3, z: 47, yaw: -.12, depth: 9, need: 0, note: 'Fountain, pool, bandstand and palm house. Bright, shallow and mostly out of the current.' },
  { id: 'front', name: 'The front door', x: 3, z: 17, yaw: .05, depth: 16, need: 30, note: 'Straight down to the steps. Lobby, ballroom, kitchen and three floors of rooms.' },
  { id: 'pier', name: 'The pier', x: 26, z: -30, yaw: -1.5, depth: 24, need: 90, note: 'The roundabout, the pavilion and the funicular car. The tide runs hard here.' },
  { id: 'dock', name: 'The seaplane dock', x: 13, z: -90, yaw: .2, depth: 38, need: 0, course: 1, note: 'The hangar, the seaplane and the edge of the deep. Needs the wreck diver course.' }
];
export const LIGHTS = { // names and notes for the five skies in water.js
  morning: ['Bright morning', 'High sun, clear blue water, and slack tide for the first half hour.'],
  bloom: ['Spring plankton', 'Green and thick with life. The mantas come in to feed.'],
  evening: ['Golden evening', 'Low warm light through the windows. The tide turns while you are down.'],
  storm: ['The day after a storm', 'Grey light, a heavy swell and a strong current. Stay in the shelter of the walls.'],
  sparks: ['Night of sparks', 'No moon. Every move you make lights the water blue.']
};
// the question: who warned the guests? each person, what is known, and the find that settles it
export const PEOPLE = {
  vane: { name: 'Casimir Vane', job: 'Manager', known: 'The newspapers thanked him. There is a medal.', proof: 'letter', no: 'He was asleep on the pier until ten to two. His own letter says so.' },
  renn: { name: 'Tobias Renn', job: 'Head gardener', known: 'Saw the pond empty and the crack behind it.', proof: 'trowel', no: 'He warned the manager at six and went home to a cottage with no telephone.' },
  oake: { name: 'Dorcas Oake', job: 'Cook', known: 'Noticed that her soup would not lie flat.', proof: 'ladle', no: 'She got a call herself, and spent the next hour making cocoa.' },
  quill: { name: 'Bertram Quill', job: 'Lift attendant', known: 'Felt the lift scrape at eleven.', proof: 'gloves', no: 'He was working the funicular from ten past one, with both hands on the brake.' },
  lund: { name: 'Dr Hesper Lund', job: 'Guest in room 214', known: 'Measured the lean every day for a week.', proof: 'ticket', no: 'She left on the four o\'clock seaplane, to shout at the mayor in person.' },
  farrant: { name: 'Odile Farrant', job: 'Night telephonist', known: 'Sat in the exchange at the top of the lift shaft.', proof: 'log', no: '' }
};
export const ASK = { title: 'Who warned the guests?', intro: 'At five past one the telephones began to ring. A calm voice said there was a small fire in the kitchen, nothing to worry about, and cocoa was being served on the hill. By eleven minutes past two the hotel was empty. At 2:34 it was gone. Nobody ever said whose voice it was.', need: 'Find the thing that settles it for at least four of these people before you put down a name.', pick: 'Put down this name', wrong: 'That does not hold.', unknown: 'Nothing found yet that settles it.', solved: 'It was Odile Farrant.' };
export const ENDING = {
  answer: { title: 'It was Odile Farrant', text: 'The gardener told the cook, the cook told the lift man, and all of them told the exchange, because everybody did. She put it together, and rang ninety-six rooms in sixty-six minutes with the same kind lie. People run from a landslide. They stroll towards cocoa. She caught the last car up, and by Monday there was nobody left to say sorry to. So she never mentioned it.' },
  all: { title: 'The record of the Grand Marlin is complete', text: 'Every place photographed and everything carried up. The medal has been moved to a new case with a new name under it. The hill has a brass plate now, and once a year, at five past one in the morning, somebody brings cocoa.' }
};
export const MOMENTS = {
  dance: { name: 'The last dance', use: 'Give the mirror ball a push', dark: 'The ball turns. It needs a light on it.', text: 'Your lamp catches the glass, and the whole ballroom starts to move. Someone from the high lake wrote in the visitors book that they had seen a drowned bell ring. This is better.', end: 'The ball slows, and the lights settle on the wall like birds.' },
  ring: { name: 'The telephone rings', use: 'Turn the handle on the switchboard', text: 'It makes its own current. In the dry half of the room, a bell on the wall rings for the first time in ninety years.', end: 'You let go of the handle. You half expect somebody to answer.' }
};
export const SAY = { // captions
  hello: 'The Grand Marlin is {0} below you.', roll: 'Breathe slowly. The line goes down to the garden.', garden: 'This was the hotel garden. The lawn is seagrass now.', edgeUp: 'Only sand and shallow water this way. The hotel is behind you.', edgeDown: 'The bay drops away here. The hotel is behind you.',
  half: 'Half your air is gone. Turn for home.', low: 'Low on air. Start up now.', ns: 'No-stop time is nearly up. Go shallower.', deco: 'Stop needed at {0} before you surface.', deep: 'You are not trained below {0}. Your head is getting foggy.', batt: 'Lamp battery is low.', dead: 'The lamp has gone out.',
  out: 'Out of air. Swim up and breathe out all the way.', noline: 'No line behind you. In here it is easy to lose the door.', tide: 'The tide has turned. The current is picking up.', tideOff: 'Slack water. The current has let go.', groan: 'The hotel is moving. Stay still and find your line.', blind: 'You cannot see. Hold the line and follow it out.', pocket: 'Old air. Keep breathing from your own set and look around.', pocketOut: 'Back under.',
  shelter: 'Calm water behind this wall.', runaway: 'Too much air in the bag. It has gone up without its load.', lifting: 'It moves. Keep it slow, and let air out as it rises.', worth: '{0}. Worth a photograph.', inside: 'You are inside. Everything here leans, so trust your depth gauge and not the floor.', mystery: 'You have enough to put a name to the voice. Open the log.', sparks: 'Move your hand and the sea lights up.'
};
export const POP = { // short messages
  tied: 'Line tied. It follows you now.', spent: 'That is all the line you have.', reeled: 'Line wound in.', lineBonus: 'Line out and line back. {0} points.', lineHere: 'Tie it at a door, a rail or a post.', bagOn: 'Bag tied on. Now put some air in it.', bagSmall: 'Too heavy for this bag.', bagOff: 'Bag packed away.', aside: '{0} moved. {1} points.', boat: '{0} sent up. {1} points.', fast: 'Too fast. Slow your ascent.', stop: 'Safety stop done. Surface when you like.', silt: 'Your fins are lifting the sand. Stay a little higher.', free: 'Free.', net: 'Caught in old net. Stay calm and cut it.', none: 'Nothing marked in that one.', open: 'It opens.', have: 'You have {0}.', yours: '{0}: yours.', nameIt: 'That name does not hold. {0}', hook: 'You are holding on. The current goes past.'
};
export const PROMPT = { roll: 'Roll in', plan: 'Plan and gear', map: 'Hotel map', climb: 'Climb into the boat', cut: 'Hold to cut the net', pick: 'Pick up: {0}', take: 'Take {0}', tie: 'Tie your line here', wind: 'Hold to follow the line out', untie: 'Wind in the line', bag: 'Tie the air bag to {0}', fill: 'Air into the bag', vent: 'Air out of the bag', drop: 'Pack the bag away', lamp: 'Lamp', cam: 'Raise the camera', snap: 'Take picture', in: 'Zoom in', out: 'Zoom out', away: 'Put camera away', down: 'Down', up: 'Up', hold: 'Hold on to the rail', jin: 'Add air to jacket', jout: 'Let air out' };
export const FRAME = ['Nothing marked in view', 'Something is in the way', 'Move closer or zoom in', 'Too close. Back off a little', 'Bring it to the middle', 'Too much water between you', 'Too dark. Get closer for the strobe', 'Hold still', 'Good', 'Lovely'];
export const GOALS = { over: 'Look over the side', roll: 'Roll in', plan: 'Plan the next dive', line: 'Follow the buoy line down to the garden', lamp: 'Switch on your lamp', pic: 'Photograph the marlin fountain', look: 'Look around the pool and the bandstand', up: 'Come up slowly. Wait at {0} for 3 minutes', photo: 'Photograph: {0} ({1})', finds: 'Things left behind: {0} of {1} found', dance: 'Get into the ballroom and give the mirror ball a light', ring: 'Get into the telephone exchange', marlin: 'Send the bronze marlin up to the boat', ask: 'Put a name to the voice, in the log', done: 'The record is complete. Dive for the pleasure of it' };
export const REPORT = { back: 'Back on the boat', emergency: 'Emergency ascent', free: 'A free dive. Nowhere to be.', bail: 'You reached the surface and the boat was beside you in a minute. No harm done, but that was the short way home.', bent: 'You came up through a stop. The crew gave you oxygen and a long talk, and kept you dry for a day.', clean: 'A clean dive. Slow up, proper stop, air to spare.', fast: 'Good work down there. Come up more slowly next time.', stop: 'Good work down there. Stop at 5 m for 3 minutes on the way up next time.' };
export const LABEL = { depth: 'Depth', ns: 'No-stop time left', air: 'Air', head: 'Heading', time: 'Dive time', batt: 'Lamp battery', line: 'Line left', cur: 'Current', bag: 'Air bag', pts: 'Points', stop: 'Safety stop', need: 'Stop needed at {0}', slack: 'slack', light: 'light', steady: 'steady', strong: 'strong' };
export const MENU = { boat: 'Boat', log: 'Dive log', plan: 'Plan a dive', gear: 'Gear', album: 'Album', finds: 'Finds', ask: 'The voice', map: 'Map', buoy: 'Buoy', light: 'Light and season', tide: 'Tide', free: 'Free dive', freeNote: 'No limits on air, time or line. Photos and finds count, but earn no points.', pts: 'Earned from pictures, finds, lifts and safe dives.', all: 'All done', album1: '{0} of {1} places photographed. A better picture replaces the old one.', then: 'Then: ', now: 'Now: ', wild: 'Wildlife: ', finds1: '{0} of {1} found. Everything goes to the museum on the hill.', notyet: 'Not found yet. ', map1: 'The plan is from an old hotel brochure. Rooms are inked in as you reach them. Filled dots are places you have photographed. Red marks are the buoys.', opens: 'Opens at {0} points earned. You have earned {1}.', course: 'Needs the wreck diver course.', first: 'After your first dive.', second: 'After three dives.', lampNeed: 'Needs the wide reef lamp.', keep: 'Keep diving' };
export const PLACES = [['Pool', 17, 46], ['Bandstand', -18, 51], ['Fountain', 0, 42], ['Palm house', 32, 40], ['Lobby', 0, 1.5], ['Ballroom', 15, 1.5], ['Kitchen', -17.5, -2.5], ['Dining room', -15, 5.5], ['Funicular', -35, -12], ['Roundabout', 40, -20], ['Pavilion', 32, -61], ['Hangar', 2, -108], ['Seaplane', 27, -101], ['The deep', 0, -121]];
// painted, printed and carved words in the world
export const SIGNS = {
  big: ['THE GRAND MARLIN'], door: ['THE GRAND MARLIN', 'Rooms, Sea Bathing, Dancing'], ballroom: ['BALLROOM'], dining: ['DINING ROOM'], office: ['MANAGER'], exchange: ['EXCHANGE', 'Please knock. We can hear you.'], kitchen: ['KITCHEN', 'Mind the step'], lift: ['LIFT'], pool: ['NO RUNNING', 'NO DIVING AT THE SHALLOW END'], deep: ['DEEP END'], band: ['LEO SANTRY', 'AND HIS EIGHT'], ball: ['SATURDAY', 'LAST NIGHT OF THE SEASON', 'GRAND BALL', 'Dancing until one'], palm: ['PALM HOUSE', 'Please do not count the bananas'], fun: ['FUNICULAR', 'Every ten minutes'], pav: ['PIER PAVILION'], madame: ['MADAME OCEANE', 'KNOWS'], tokens: ['ONE TOKEN', 'ONE RIDE'], plane: ['SEAPLANE TRIPS', 'Ten and four o\'clock'], fire: ['IN CASE OF FIRE', 'lift the receiver'], breakfast: ['Breakfast is at eight.', 'The sea is at any time.'], lost: ['LOST', 'one ear trumpet'], keys: ['KEYS'],
  nums: ['201', '203', '205', '207', '209', '211', '212', '213', '214', '215']
};
export const NOW = ['Garden', 'Lobby', 'Ballroom', 'Kitchen', 'Second floor', 'Exchange'];
export const f = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[+i]);
