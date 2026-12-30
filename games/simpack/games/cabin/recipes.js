// SimPack - Snowed-In Cabin: what you can cook, what is on the shelves, the wood pile and the storm. Plain data.
// Produced by Jack Orville Rose Jr
// in: vessel, min: minutes at the right heat, heat: [too cool below, too hot above] degrees C in the pan, stir: minutes between stirs, flip: true
export const RECIPES = [
  { id: 'stew', name: 'Beef and root stew', in: 'oven', min: 95, heat: [82, 150], stir: 30, use: { beef: 1, roots: 1, water: 1 }, food: 55, warm: 14, col: [[.34, .13, .06], [.20, .085, .035]], text: 'Low and slow. Stir now and then and keep it off the hottest plate.' },
  { id: 'cornbread', name: 'Cornbread', in: 'skillet', min: 30, heat: [130, 215], lid: true, use: { meal: 1 }, food: 28, warm: 5, col: [[.72, .52, .18], [.52, .27, .075]], text: 'Covered in the skillet at a middling heat until the edges pull away.' },
  { id: 'pancakes', name: 'Pancakes', in: 'skillet', min: 11, heat: [140, 215], flip: true, use: { flour: 1 }, food: 24, warm: 4, col: [[.74, .60, .36], [.44, .20, .06]], text: 'Hot pan. Turn them once, when the bubbles stay open.' },
  { id: 'beans', name: 'Beans and bacon', in: 'oven', min: 60, heat: [82, 160], stir: 22, use: { beans: 1 }, food: 38, warm: 9, col: [[.36, .15, .06], [.22, .075, .028]], text: 'Let it bubble gently. Beans stick when nobody stirs.' },
  { id: 'trout', name: 'Pan-fried trout', in: 'skillet', min: 15, heat: [150, 235], flip: true, use: { trout: 1 }, food: 34, warm: 5, col: [[.44, .40, .34], [.42, .22, .07]], text: 'Skin side first in a hot pan, then turn it once.' },
  { id: 'cocoa', name: 'Cocoa', in: 'pan', min: 9, heat: [66, 97], stir: 5, use: { milk: 1 }, food: 9, warm: 16, col: [[.30, .16, .09], [.17, .075, .035]], text: 'Warm the milk slowly. It scorches if it boils.' },
  { id: 'bread', name: 'Skillet loaf', in: 'oven', min: 48, heat: [150, 225], lid: true, rise: 35, use: { flour: 1, water: .5 }, food: 40, warm: 4, col: [[.74, .63, .44], [.45, .22, .07]], text: 'Set the dough on the warm shelf to rise first, then bake it with the lid on.' },
  { id: 'eggs', name: 'Eggs and bacon', in: 'skillet', min: 9, heat: [125, 200], use: { eggs: 1 }, food: 26, warm: 4, col: [[.80, .74, .60], [.55, .34, .12]], text: 'A quick one. Take it off before the edges go brown.' }
];
export const STOCK = { beef: 1, roots: 2, meal: 2, flour: 3, beans: 2, trout: 1, milk: 3, eggs: 2, dogfood: 3 };
export const STOCK_NAMES = { beef: 'Beef', roots: 'Potatoes and carrots', meal: 'Cornmeal', flour: 'Flour', beans: 'Beans', trout: 'Trout', milk: 'Milk and cocoa', eggs: 'Eggs and bacon', water: 'Water', dogfood: 'Dog food' };
// kg per cubic metre dry, minutes a one kilo split burns at a steady draught, how hard it is to split, sparks
export const WOODS = { pine: { name: 'pine', rho: 440, min: 46, hard: .8, spit: 1 }, birch: { name: 'birch', rho: 590, min: 66, hard: 1, spit: .25 }, oak: { name: 'oak', rho: 710, min: 98, hard: 1.45, spit: .15 } };
// hour, wind mph, snow inches per hour, temperature F, pressure inHg. h counts on past midnight (25 is 1 am)
export const STORM = [[20, 22, 1.8, 20, 29.42], [21, 30, 2.6, 17, 29.26], [22.3, 42, 3.8, 12, 29.02], [23.6, 47, 4.4, 6, 28.80], [24.4, 40, 3.4, 3, 28.71], [24.7, 7, .4, 2, 28.70], [25.5, 6, .3, 0, 28.74], [25.8, 40, 3.5, -3, 28.92], [26.8, 54, 4.8, -8, 29.10], [28.2, 50, 4.2, -13, 29.34], [29.4, 32, 2.4, -15, 29.60], [30.3, 12, .6, -15, 29.82], [30.9, 3, 0, -13, 29.95], [32, 2, 0, -8, 30.02]];
export const STORM_COSY = [[20, 20, 2.4, 18, 29.3], [23, 26, 2.8, 12, 29.2], [26, 22, 2.4, 9, 29.2], [29, 25, 2.6, 8, 29.2], [44, 20, 2.4, 18, 29.3]];
export const BOOK = [
  ['On fires', 'A stove wants three things: dry wood, air from below, and a pipe that pulls. If the glass goes black you are starving it. Open the slots, then the damper, and wait.', 'Oak lasts, pine hurries, birch does as it is asked. Start with pine and settle on oak before you sleep.', 'To keep a fire until morning, let it fall to coals, bank them with ash, and close the air to a finger. You will thank yourself.'],
  ['On snow', 'Snow is a blanket. A cabin buried to the eaves is quieter and warmer than one standing in the wind. But a pipe under snow is a killer. Listen for the alarm and knock the pipe clear.', 'Rake the roof before it groans twice.', 'If the wind stops in the middle of a storm, look at the glass on the wall. Low and still means you are in the eye. Rising fast means the other half is coming.'],
  ['The year the pass closed', 'We had eleven days of it. By the third the windows were blue, by the fifth they were white, and by the sixth we stopped looking.', 'The dog minded least. She slept by the stove, ran in her dreams, and asked for supper at six.', 'On the last morning I dug upward and put my head out into the quietest place I have ever been. There was no fence, no path and no road. There was only the light.'],
  ['Things worth knowing', 'Never let go of the rope. The shed is thirty paces off and you can miss it by one.', 'Hang wet things high. Eat before you are hungry. Sleep before you are tired.', 'A pan that is too hot will tell you by the smell. A pan that is too cool will not tell you at all.']
];
