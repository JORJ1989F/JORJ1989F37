// SimPack - Late Night Delivery: thirty-four neighbours and what happens to them over the nights. All invented.
// Produced by Jack Orville Rose Jr
// at: hill 1-14, flat '2E', row door number, boat 0-4, or a named place. eats: what they order. v: visits, each [note, instructions, what they say, [your reply, their answer, kindness], [reply, answer, kindness]]
export const PEOPLE = [
  { id: 'mabel', n: 'Mabel', at: { hill: 3 }, eats: ['tomsoup', 'bread'], v: [
    ['Third house, dark green door. I am slow, please wait for me.', ['wait'], 'Goodness, it is still steaming. My mother carried soup up this hill in a pail.', ['Did she spill much?', 'Every single time. We called it the soup path.', 1], ['Enjoy it while it is hot.', 'I intend to, dear.', .7]],
    ['It is me, soup path. Still slow.', ['wait'], 'I told my sister about you. She says I should eat vegetables.', ['Tomato counts.', 'That is precisely what I told her!', 1], ['Your sister is right.', 'Do not tell her that.', .8]],
    ['Two spoons tonight, please.', ['wait'], 'My sister came. She has been here one hour and has moved all my cups.', ['Two spoons, as ordered.', 'You are a peacemaker.', 1], ['Good luck with the cups.', 'I shall need it.', .8]]] },
  { id: 'tomas', n: 'Tomas', at: { flat: '3B' }, eats: ['wings', 'fries', 'cola'], v: [
    ['Third floor, lift is having one of its nights. Stairs are fine.', ['stairs'], 'You took the stairs! The lift has been thinking about floor two since Tuesday.', ['It hummed at me.', 'It does that. We have named it Gerald.', 1], ['Good exercise.', 'That is what my knees say, in a different voice.', .7]],
    ['Gerald the lift is better but moody. Stairs if you can.', ['stairs'], 'I am building a ship out of matchsticks. Please do not sneeze.', ['How many matchsticks?', 'Four thousand. I have regrets.', 1], ['I will hold my breath.', 'You are a professional.', .9]],
    ['The ship is finished. Stairs, quietly!', ['stairs', 'quiet'], 'Behold. She floats in theory.', ['She is beautiful.', 'I am naming her after the lift.', 1], ['Is that glue on your ear?', 'It has been a long week.', .8]]] },
  { id: 'baby', n: 'Priya and Sam', at: { flat: '2F' }, eats: ['curry', 'dumplings'], v: [
    ['Do NOT ring. Do not wake the baby. Knock like a moth.', ['quiet'], '(whispering) You are a miracle. She has been asleep for eleven minutes.', ['(whisper) Congratulations.', '(whisper) Thank you. We are so tired.', 1], ['(whisper) Curry, still hot.', '(whisper) We may cry.', .9]],
    ['Still a baby. Still a moth, please.', ['quiet'], '(whispering) Fourteen minutes tonight. A family record.', ['(whisper) Soon it will be twenty.', '(whisper) Do not promise things.', 1], ['(whisper) Sleep well.', '(whisper) What is that word?', .8]],
    ['You may ring! She is awake and wants to meet you.', [], 'This is Juno. Juno, this is the person who brings the curry.', ['Hello Juno.', 'She waved! She has never waved!', 1], ['Fine grip on that spoon.', 'She takes after my mother.', .9]]] },
  { id: 'goose', n: 'Mr. Pell', at: { hill: 7 }, eats: ['skewers', 'udon'], v: [
    ['The dog is friendly. The goose is not. Walk, do not run.', ['walk'], 'You met Admiral. He was here before the house.', ['He looked right through me.', 'He respects you. That is his respectful look.', 1], ['He bit my shoelace.', 'He collects them.', .8]],
    ['Admiral is in a mood about the moon. Please walk.', ['walk'], 'He likes you. He only hissed twice.', ['We have an understanding.', 'Nobody has ever said that before.', 1], ['Is he for sale?', 'He heard that.', .5]],
    ['Admiral has a visitor. Please walk extra nicely.', ['walk'], 'There is a second goose. He has not told me her name.', ['Congratulations to Admiral.', 'I will pass that on, from a distance.', 1], ['Two of them?', 'I know. I have bought taller boots.', .8]]] },
  { id: 'dell', n: 'Dell, night desk', at: { place: 'hospital' }, eats: ['noodles', 'tea', 'salad'], v: [
    ['Night entrance, ring nothing, just come to the desk.', ['quiet'], 'You found the good entrance. Nobody finds the good entrance.', ['Quiet night?', 'We never say that word here. Quick, touch the wood.', 1], ['Here is your soup.', 'You are the best thing since midnight.', .8]],
    ['Same desk. Extra napkins, there was an incident with a pudding.', ['extra'], 'The pudding won. Thank you for the napkins.', ['How is the ceiling?', 'We are not discussing the ceiling.', 1], ['Long shift?', 'Eleven hours. The soup makes it ten.', .9]],
    ['It is my last week of nights. Come and say hello.', [], 'From Monday I will see daylight. I hear it is bright.', ['You will miss the moon.', 'I will miss the soup.', 1], ['Well earned.', 'Thank you. Truly.', 1]]] },
  { id: 'guard', n: 'Rosalind, floor 11', at: { place: 'tower' }, eats: ['burger', 'fries', 'cola'], v: [
    ['Leave it with the guard. His name is Osman. Say it is for eleven.', ['guard'], 'For eleven? Again? She works later than the lights do.', ['Tell her to go home.', 'I tell her every night. She throws me a chip.', 1], ['For eleven, yes.', 'I will send it up in the lift.', .8]],
    ['Osman again. Tell him the crossword is on the desk.', ['guard'], 'Seven letters, "keeps watch". I have been staring at it for an hour.', ['Is it lantern?', 'Lantern. LANTERN! You are wasted on that bicycle.', 1], ['Could it be your job?', 'Guard is five. I checked.', .8]],
    ['Two burgers. One is for Osman. Do not let him refuse.', ['guard'], 'For me? She never. Well. Tell nobody that a guard went soft.', ['Your secret is safe.', 'Good. That is supposed to be my line.', 1], ['Eat it hot.', 'Yes, boss.', .9]]] },
  { id: 'nico', n: 'Nico', at: { flat: '4G' }, eats: ['pizza', 'cola'], v: [
    ['Can you draw a cat on the box? It is for a very serious reason.', ['cat'], 'It has whiskers! My daughter said nobody would do it. She owes me a dish duty.', ['Glad to be of service.', 'Art and pizza. A renaissance.', 1], ['Cats are hard.', 'It looks a bit like a potato. I love it.', .8]],
    ['She has requested a cat in a hat.', ['cat'], 'A HAT. She has gone quiet. That is the highest praise.', ['What animal is next?', 'Do not ask her that. Oh no. She has a list.', 1], ['The hat took a while.', 'It shows. In a good way.', .9]],
    ['Final request: the cat, but happy.', ['cat'], 'It is going on the fridge with the others. You have an exhibition.', ['Will there be snacks?', 'You brought them.', 1], ['Thank you.', 'No, thank YOU.', .9]]] },
  { id: 'wren', n: 'Wren', at: { boat: 0 }, eats: ['salad', 'plum'], v: [
    ['Houseboat called Moth. Mind the ropes, and the step moves.', [], 'You did not fall in! That is one point to you, none to the river.', ['It was close.', 'It is always close. That is the river for you.', 1], ['Your boat is lovely.', 'She leaks a bit, but so do I when I laugh.', .9]],
    ['Boat called Moth. I have fixed the step. Mostly.', [], 'It rocks less now. I used a cookbook.', ['Which cookbook?', 'The one about puddings. Good and heavy.', 1], ['A fine repair.', 'I have no training at all.', .8]],
    ['Moth again. I am leaving in the morning, down river.', [], 'I wanted one last salad from the street before I go.', ['Send a postcard.', 'I will. It may be damp.', 1], ['Safe travels.', 'Thank you. Feed the moths for me.', 1]]] },
  { id: 'fire', n: 'Crew at Station 4', at: { place: 'fire' }, eats: ['chicken', 'fries', 'burger', 'pizza'], v: [
    ['Big table inside the open bay. We may have to run.', [], 'Quick, before the bell goes. It always goes when the food comes.', ['I will be fast.', 'Faster than us, if it rings.', 1], ['It is still hot.', 'So is our job, ha.', .8]],
    ['Same table. We ate standing up last time.', [], 'Sitting! We are all sitting! Nobody move!', ['I will tiptoe out.', 'You understand us.', 1], ['Enjoy the chairs.', 'We intend to.', .8]],
    ['Bring yourself in, there is a badge for you.', [], 'Honorary crew. It is a jar lid with a pin, but we mean it.', ['I will wear it every night.', 'Then you are on the rota. Joking. Mostly.', 1], ['I am honoured.', 'You kept us fed all month.', 1]]] },
  { id: 'ivo', n: 'Ivo on the air', at: { place: 'radio' }, eats: ['fried', 'tea'], v: [
    ['Night Radio 98. If the red light is on, whisper.', ['quiet'], '(whispering) We are live. Say nothing. Well, say something small.', ['(whisper) Noodles.', '(whisper) The whole city heard that. Perfect.', 1], ['(whisper) Good show.', '(whisper) My mother and nine others agree.', .8]],
    ['Red light means whisper. You are famous, by the way.', ['quiet'], '(whispering) Listeners keep asking about the noodle voice.', ['(whisper) Is that me?', '(whisper) It is now. Sign this napkin.', 1], ['(whisper) Oh no.', '(whisper) Oh yes.', .8]],
    ['Come in. I want to thank someone on air.', ['quiet'], '(whispering) This next hour goes out to everyone who carries things at night.', ['(whisper) Thank you, Ivo.', '(whisper) Thank YOU. Now the weather.', 1], ['(whisper) I should go, food is getting cold.', '(whisper) A true professional.', .9]]] },
  { id: 'blue', n: 'Hattie', at: { place: 'blue' }, eats: ['chicken', 'lemon'], v: [
    ['Blue door behind the bakery. Through Cat Passage. Not the front!', ['blue'], 'Everyone goes to the front. I live at the back, with the warm wall.', ['The bread wall?', 'Best radiator in town. Smells of buns.', 1], ['Easy once you know.', 'That is what I say about everything.', .8]],
    ['Blue door. The cat may supervise.', ['blue'], 'Did Biscuit inspect the bag? He is very thorough.', ['He gave it a pass.', 'High praise. He failed the postman.', 1], ['He sat on my foot.', 'You have been chosen.', .9]]] },
  { id: 'june', n: 'June', at: { flat: '1C' }, eats: ['cake'], v: [
    ['Birthday cake for my dad. He is ninety. Please keep it level!', ['level'], 'Oh, look at it. Ninety candles would have been a fire hazard, so we chose five.', ['Happy birthday to him.', 'I will tell him it came by bicycle. He was a cyclist.', 1], ['Not a scratch on it.', 'You must have the hands of a surgeon.', .8]],
    ['A tiny cake this time, for no reason at all.', ['level'], 'Dad says the best cakes are for no reason.', ['Wise man.', 'He says that is also for no reason.', 1], ['Here you go.', 'Straight to the good plates.', .7]]] },
  { id: 'arlo', n: 'Arlo', at: { hill: 10 }, eats: ['tacos', 'burrito'], v: [
    ['Leave it on the porch chair please, I am on a call. Send a photo.', ['leave'], '', null, null],
    ['Porch chair again. If it is raining, under the roof.', ['leave'], '', null, null],
    ['I am off the call! Ring, I would like to say hello.', [], 'At last, a face! I have only seen your photographs. Lovely framing.', ['The porch did the work.', 'Modest AND punctual.', 1], ['Nice to meet you.', 'And you. I told the call about you.', .9]]] },
  { id: 'sol', n: 'Sol', at: { row: 9 }, eats: ['dumplings', 'tea'], v: [
    ['Number 9, the door by the clock shop. Buzzer is broken, call up!', ['call'], 'Down in a second! The buzzer broke in spring. Which spring, nobody knows.', ['Good echo here.', 'The whole street knows my dinner now.', 1], ['I can wait.', 'And you did. Thank you.', .8]],
    ['Buzzer still broken. Sing if you like.', ['call'], 'I heard you over the kitchens. You should be on the radio.', ['Funny you say that.', 'Wait. Are you the noodle voice?', 1], ['Hungry?', 'Since noon.', .8]]] },
  { id: 'ezra', n: 'Ezra', at: { row: 21 }, eats: ['noodles', 'fried'], v: [
    ['Number 21, night painter. If I do not answer I am up a ladder.', ['wait'], 'Mind the paint. That is the door. That is also the paint.', ['Nice colour.', 'It is called "nearly blue". I mixed it by accident.', 1], ['Some got on the bag.', 'Now it is a limited edition.', .8]],
    ['Same door, dry this time.', ['wait'], 'I finished the big one. It is the street, but how it smells.', ['How do you paint a smell?', 'With a lot of orange.', 1], ['Can I see it?', 'When it opens. You are on the list.', .9]]] },
  { id: 'fern', n: 'Fern', at: { hill: 5 }, eats: ['icecream'], v: [
    ['Ice cream. It is hot. I am melting faster than it is.', ['cold'], 'It is still in the shape of ice cream! You raced the summer.', ['It was close.', 'I will write a poem about it.', 1], ['Eat fast.', 'Already started.', .8]],
    ['Ice cream again. The fan has given up.', ['cold'], 'I have named the fan. It did not help.', ['What is it called?', 'Breezy. It was optimism.', 1], ['Stay cool.', 'With this, I might.', .8]]] },
  { id: 'otto', n: 'Otto', at: { flat: '2H' }, eats: ['wings', 'pizza'], v: [
    ['Second floor. Look for the mat that says OH NO, NOT YOU.', [], 'The mat is a joke. My aunt did not get it. She has gone home.', ['I felt very welcome.', 'Ha! See? You get it.', 1], ['Rude mat.', 'I will buy a second, politer mat.', .7]],
    ['I have a new mat. It took me a week to choose.', [], 'It is plain brown. I lost my nerve.', ['Bring back the old one.', 'You are right. The people have spoken.', 1], ['It is very brown.', 'It is, is it not.', .7]]] },
  { id: 'lin', n: 'Mrs. Lin', at: { flat: '4A' }, eats: ['buns', 'tea'], v: [
    ['Fourth floor. Please take the lift, your poor legs.', ['lift'], 'You took the lift! Good. The last one ran up and could not speak for an hour.', ['It has a nice hum.', 'My husband fixed that lift for thirty years. It still hums his tune.', 1], ['Here are your buns.', 'Take one for the road. I insist with my eyes.', .9]],
    ['Take the lift, and say hello to it.', ['lift'], 'Did you say hello?', ['I did. It hummed.', 'It likes you.', 1], ['I forgot.', 'It will forgive you. It is a good lift.', .7]]] },
  { id: 'gus', n: 'Gus', at: { boat: 3 }, eats: ['chicken', 'cola'], v: [
    ['Boat called Teapot. I am the one with the accordion, sorry.', [], 'I will stop playing if you want. Everyone else does.', ['One more song.', 'ONE MORE. You heard that, neighbours!', 1], ['The chicken is hot.', 'Then the music waits.', .8]],
    ['Teapot. I have learned a second song.', [], 'It is the first song, but slower.', ['A bold choice.', 'Thank you. The ducks left.', 1], ['Practice helps.', 'So they tell me, from far away.', .8]]] },
  { id: 'ada', n: 'Ada', at: { hill: 12 }, eats: ['pancakes', 'milk'], v: [
    ['Pancakes for a night owl. Syrup on the side, please check.', ['extra'], 'You brought the syrup. Civilisation continues.', ['Could not have that on my conscience.', 'A person of principle.', 1], ['Up late?', 'Up early. It depends who you ask.', .8]],
    ['Same again. I am watching the moon with the telescope.', ['extra'], 'Quick, look, before the cloud. That bright one is not a star, it is a planet.', ['It is beautiful.', 'Three minutes well spent. Tip included.', 1], ['Next time.', 'It will still be there. Good thing about planets.', .7]]] },
  { id: 'bram', n: 'Bram', at: { row: 31 }, eats: ['burger', 'fries'], v: [
    ['Number 31. I play drums. I will not hear you. Knock on the beat.', ['call'], 'You knocked in five four! Nobody knocks in five four!', ['By accident.', 'The best music is.', 1], ['Your dinner.', 'And a drum solo to say thanks. Kidding. It is late.', .8]],
    ['Number 31. I bought pads. The neighbours sent flowers.', ['call'], 'Listen. Silence. Terrible, is it not?', ['I miss the noise.', 'That is the nicest thing anybody has said.', 1], ['Peaceful.', 'Suspiciously peaceful.', .7]]] },
  { id: 'kit', n: 'Kit', at: { flat: '3E' }, eats: ['fried', 'plum'], v: [
    ['Exam tomorrow. Please leave it at the door and knock once.', ['leave', 'quiet'], '', null, null],
    ['Exam went well!! Ring the bell, I want to tell someone.', [], 'I passed! You are the first person I am telling who is not my plant.', ['Congratulations!', 'The plant said nothing. You win.', 1], ['Well done.', 'Thank you. The noodles helped.', .9]]] },
  { id: 'vera', n: 'Vera', at: { hill: 1 }, eats: ['bread', 'tea'], v: [
    ['First house on the hill. The bread is for breakfast, the tea is for now.', [], 'Warm bread at this hour. The whole house will wake up and pretend it was an accident.', ['Hide it quickly.', 'Behind the teapot. Good thinking.', 1], ['Smells good, right?', 'It is unfair, how good.', .8]],
    ['They found the bread last time. Bring two.', [], 'One is a decoy.', ['A clever plan.', 'I raised five children. I have had practice.', 1], ['Good luck.', 'Luck has nothing to do with it.', .8]]] },
  { id: 'milo', n: 'Milo', at: { row: 12 }, eats: ['wings', 'lemon'], v: [
    ['Number 12, up by the vending machine. I lost my cat. Orange. Biscuit.', ['wait'], 'Have you seen a cat? Orange. Loud. Thinks he is a judge.', ['I will look for him.', 'Would you? He likes warm walls.', 1], ['Sorry, no.', 'He will come home when he is cross enough.', .7]],
    ['Number 12. Ask me about the cat.', ['wait'], 'He is back! He has gained weight. He has been eating somewhere.', ['Behind the bakery, I hear.', 'That explains the crumbs.', 1], ['Good news.', 'The best. He is sitting on my homework.', .9]]] },
  { id: 'saskia', n: 'Saskia', at: { boat: 1 }, eats: ['udon', 'salad'], v: [
    ['Boat called Daydream. Hand it over the rail, I am holding a rope.', [], 'If I let go, the boat goes to sea. You came at a very good time.', ['Shall I tie it?', 'A bowline! Where did you learn that?', 1], ['I will put it here.', 'Good. One hand for the soup, one for the ship.', .8]],
    ['Daydream. No rope this time, I promise.', [], 'I tied everything twice. Now I cannot untie it.', ['A good problem.', 'We live here now. Firmly.', 1], ['Dinner, then knots.', 'In that order. Yes.', .8]]] },
  { id: 'hugo', n: 'Hugo', at: { flat: '1E' }, eats: ['soap', 'milk'], v: [
    ['I know it is not food. Please do not ask about the kitchen.', [], 'I am not going to explain the foam.', ['I saw nothing.', 'You are a good person.', 1], ['There is foam on your ear.', 'There is foam on everything.', .8]],
    ['Dish soap again. It is a long story.', [], 'It was the washing machine this time.', ['Different room, at least.', 'I am working my way round the flat.', 1], ['Less soap, maybe?', 'Now you tell me.', .7]]] },
  { id: 'opal', n: 'Opal', at: { hill: 14 }, eats: ['curry', 'tea'], v: [
    ['Top of the hill, last house. Sorry about the hill.', [], 'You made it! Nobody comes up here but owls and you.', ['The view is worth it.', 'At four in the morning you can see the baker switch on his light.', 1], ['That hill is steep.', 'I have complained to it for years.', .8]],
    ['Still at the top. I baked something for you to take down.', [], 'It is a ginger biscuit. It weighs nothing, I checked.', ['Thank you, Opal.', 'You carry everyone\'s dinner. Somebody should carry you a biscuit.', 1], ['I should not.', 'You should. Look at that hill.', .8]]] },
  { id: 'rex', n: 'Rex', at: { row: 37 }, eats: ['pizza', 'wings', 'cola'], v: [
    ['Number 37. Six of us, one film, no agreement.', [], 'We have been choosing a film for two hours. The pizza is the only thing we agreed on.', ['Pick the shortest.', 'Genius. GENIUS. Everyone, we have a plan.', 1], ['Good luck.', 'We are past luck.', .8]],
    ['Number 37. We chose a film. It was terrible.', [], 'It had no ending. It just stopped. We clapped.', ['Sounds like art.', 'That is what Bea said, and then we argued again.', 1], ['Next time a comedy.', 'It WAS a comedy.', .8]]] },
  { id: 'tess', n: 'Tess', at: { flat: '4C' }, eats: ['cake', 'tea'], v: [
    ['Fourth floor. Cake for someone who fixed my roof. Keep it level please.', ['level'], 'It rained in my kitchen for a week. This is a thank you cake.', ['Lucky roofer.', 'She is asleep on the sofa. She fixed it at midnight.', 1], ['Safe and level.', 'More than my ceiling was.', .8]],
    ['Level please, and I promise it is the last cake.', ['level'], 'It is not the last cake.', ['I never believed you.', 'We understand each other.', 1], ['See you next week.', 'Probably Thursday.', .9]]] },
  { id: 'emil', n: 'Emil', at: { row: 15 }, eats: ['skewers', 'tea'], v: [
    ['Number 15. I mend clocks. Be on time, they are all watching.', ['fast'], 'Forty one clocks and every one says you did well.', ['Do they agree?', 'Never. That is why I have forty one.', 1], ['Just in time.', 'Clocks love a joke like that.', .8]],
    ['Number 15. Forty two clocks now.', ['fast'], 'The new one runs backwards. You arrived before you left.', ['That explains my legs.', 'Ha! Sit down before you were tired.', 1], ['On time again.', 'All forty two noticed.', .8]]] },
  { id: 'bea', n: 'Bea', at: { flat: '3G' }, eats: ['tacos', 'lemon'], v: [
    ['Third floor. Dancing lessons at night, please knock loudly.', ['call'], 'One two three, one two, hello! Sorry. I cannot stop.', ['After you.', 'You have rhythm! Bag and all!', 1], ['Mind the tacos.', 'They are in safe feet.', .8]],
    ['Third floor. I passed level one. I still knock into chairs.', ['call'], 'Look, a turn! That was the lamp. The lamp was old.', ['A graceful lamp.', 'It went down beautifully.', 1], ['Are you all right?', 'Never better. Tacos!', .9]]] },
  { id: 'walt', n: 'Walt', at: { hill: 8 }, eats: ['tomsoup', 'burger'], v: [
    ['Sprinkler is stuck on. Go round it or be brave.', [], 'You are only half wet! The post never manages that.', ['I timed it.', 'It takes four seconds to come round. Took me a year to notice.', 1], ['My socks disagree.', 'I will add socks to the tip.', .8]],
    ['Sprinkler fixed. Now it is the gate.', [], 'Lift, push, apologise. That is how the gate works.', ['I apologised twice.', 'That is why it opened.', 1], ['Buy a new gate?', 'That gate and I grew up together.', .8]]] },
  { id: 'nadia', n: 'Nadia', at: { row: 4 }, eats: ['curry', 'plum'], v: [
    ['Number 4. I bake at the shop at three, so this is breakfast.', ['fast'], 'Dinner for you, breakfast for me. We are both wrong about the time.', ['Good morning, then.', 'Good night! Oh, I like you.', 1], ['Work well.', 'The dough does the work. I just shout at it.', .8]],
    ['Number 4. Tell me if the loaves are out yet.', ['fast'], 'Are they golden? Tell me they are golden.', ['Golden and singing.', 'Singing! Yes! You heard the crust!', 1], ['They looked fine.', 'Fine. FINE. I must go.', .7]]] },
  { id: 'pim', n: 'Pim and Lou', at: { boat: 4 }, eats: ['pancakes', 'icecream'], v: [
    ['Boat called Slow Heron. We are playing cards, nobody is winning.', [], 'You are the tie breaker. Red or black?', ['Red.', 'YES. Lou, wash the dishes.', 1], ['Black.', 'NO. Pim, wash the dishes.', 1]],
    ['Slow Heron. Still playing. Same game.', [], 'It has been two weeks. We forgot the rules on Monday.', ['Who is ahead?', 'The heron, we think.', 1], ['Pancakes help.', 'They always do.', .8]]] },
];
export const OPEN = ['Order up.', 'One for the road.', 'Fresh out.', 'Careful, it is hot.', 'That smells good, right?'];
