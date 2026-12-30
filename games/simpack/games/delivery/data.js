// SimPack - Late Night Delivery: the kitchens and what they cook. Every name here is invented for this game.
// Produced by Jack Orville Rose Jr
export const APP = 'Owlbag';
// temp: how it leaves the kitchen in C. tau: minutes to lose 63 percent of its heat in still night air, in its box. crisp: how fast steam softens it. liquid: how easily it spills. lvl: must stay level
export const FOOD = {
  noodles: { n: 'Beef noodle soup', t: 86, tau: 46, liquid: 1, box: 'bowl', price: 11.5 }, udon: { n: 'Mushroom udon', t: 84, tau: 46, liquid: 1, box: 'bowl', price: 10.5 }, fried: { n: 'Wok noodles', t: 82, tau: 22, box: 'carton', price: 9.5 },
  dumplings: { n: 'Pork dumplings, 8', t: 80, tau: 17, box: 'steamer', price: 8 }, buns: { n: 'Steamed buns, 4', t: 78, tau: 19, box: 'steamer', price: 7 },
  pizza: { n: 'Pepperoni pizza', t: 88, tau: 15, crisp: .8, tilt: .5, box: 'pizza', price: 13 }, margherita: { n: 'Margherita pizza', t: 87, tau: 15, crisp: .8, tilt: .5, box: 'pizza', price: 11.5 },
  tacos: { n: 'Tacos, 3', t: 72, tau: 10, crisp: .5, box: 'tray', price: 9 }, burrito: { n: 'Bean burrito', t: 76, tau: 20, box: 'wrap', price: 8.5 },
  chicken: { n: 'Fried chicken bucket', t: 86, tau: 20, crisp: 1, box: 'bucket', price: 14 }, wings: { n: 'Hot wings, 10', t: 84, tau: 14, crisp: 1, box: 'tray', price: 10 }, fries: { n: 'Fries', t: 84, tau: 7, crisp: 1.3, box: 'fries', price: 4 },
  burger: { n: 'Double cheeseburger', t: 74, tau: 14, crisp: .3, box: 'clam', price: 10 }, pancakes: { n: 'Midnight pancakes', t: 74, tau: 12, box: 'clam', price: 8 },
  curry: { n: 'Chickpea curry and rice', t: 84, tau: 34, liquid: .7, box: 'bowl', price: 10 }, tomsoup: { n: 'Tomato soup', t: 86, tau: 44, liquid: 1.1, box: 'bowl', price: 7 },
  skewers: { n: 'Charcoal skewers, 6', t: 78, tau: 9, box: 'tray', price: 11 }, bread: { n: 'Warm loaf', t: 62, tau: 30, crisp: .5, box: 'paper', price: 5 }, croissant: { n: 'Croissants, 4', t: 55, tau: 14, crisp: .6, box: 'paper', price: 8 },
  salad: { n: 'Green bowl', t: 6, tau: 60, cold: 1, box: 'clear', price: 9 }, icecream: { n: 'Two scoops', t: -12, tau: 24, cold: 1, melt: 1, box: 'cup', price: 6 }, cake: { n: 'Birthday cake', t: 9, tau: 150, cold: 1, lvl: 1, box: 'cake', price: 28 },
  cola: { n: 'Cola', t: 4, tau: 38, cold: 1, liquid: .8, box: 'drink', price: 3, col: '#3a1408' }, plum: { n: 'Plum iced tea', t: 4, tau: 38, cold: 1, liquid: .8, box: 'drink', price: 4, col: '#8a2238' }, lemon: { n: 'Lemonade', t: 4, tau: 38, cold: 1, liquid: .8, box: 'drink', price: 4, col: '#d8c24a' }, tea: { n: 'Hot tea', t: 82, tau: 24, liquid: .7, box: 'drink', price: 3, col: '#7a4a1c' }, milk: { n: 'Pint of milk', t: 4, tau: 45, cold: 1, box: 'carton2', price: 2 }, soap: { n: 'Dish soap', t: 25, tau: 999, box: 'carton2', price: 3 },
};
export const EXTRA = { chili: 'Chili oil', soy: 'Soy sauce', ketchup: 'Ketchup', salsa: 'Green salsa', garlic: 'Garlic dip', chop: 'Chopsticks', spoon: 'Spoon', candles: 'Candles', napkins: 'Napkins', lime: 'Lime wedges', syrup: 'Syrup' };
// at: middle of the front in metres along the street, side: n or s, w: width
export const SHOPS = {
  noodle: { name: 'Third Bowl', sub: 'Noodles till four', side: 'n', x: -37.6, w: 7.4, menu: ['noodles', 'udon', 'fried'], drink: ['tea', 'cola'], ex: ['chili', 'chop', 'soy'], wait: [40, 90], col: '#8c1f16', cook: 'wok' },
  dumpling: { name: 'Little Cloud', sub: 'Dumplings, buns', side: 'n', x: -25.6, w: 6.8, menu: ['dumplings', 'buns'], drink: ['tea', 'plum'], ex: ['soy', 'chili', 'chop'], wait: [30, 70], col: '#d9cba8', cook: 'steam' },
  pizza: { name: 'Slow Ember', sub: 'Wood oven pizza', side: 'n', x: -12.8, w: 7.8, menu: ['pizza', 'margherita'], drink: ['cola', 'lemon'], ex: ['garlic', 'chili', 'napkins'], wait: [50, 100], col: '#2c4030', cook: 'oven' },
  bakery: { name: 'First Loaf', sub: 'Bread from midnight', side: 'n', x: 1.2, w: 7, menu: ['bread', 'croissant'], drink: ['tea', 'milk'], ex: ['napkins'], wait: [20, 50], col: '#caa468', cook: 'bake' },
  tea: { name: 'Cold Plum', sub: 'Iced tea', side: 'n', x: 7.5, w: 4.2, menu: ['salad'], drink: ['plum', 'lemon', 'tea'], ex: ['napkins', 'spoon'], wait: [20, 45], col: '#4a2440', cook: 'tea' },
  chicken: { name: 'Crackle Hen', sub: 'Fried chicken', side: 'n', x: 16.8, w: 7.2, menu: ['chicken', 'wings', 'fries'], drink: ['cola', 'lemon'], ex: ['ketchup', 'garlic', 'napkins'], wait: [40, 90], col: '#b8451c', cook: 'fry' },
  diner: { name: 'Second Supper', sub: 'Open all night', side: 'n', x: 31, w: 9.4, menu: ['burger', 'pancakes', 'fries'], drink: ['cola', 'milk', 'tea'], ex: ['ketchup', 'syrup', 'napkins'], wait: [45, 95], col: '#1f3f46', cook: 'grill' },
  corner: { name: 'Lamp & Larder', sub: 'Everything, badly sorted', side: 'n', x: 44, w: 7, menu: ['soap', 'milk'], drink: ['cola', 'lemon'], ex: ['napkins'], wait: [10, 25], col: '#3a5230', cook: 'shelf' },
  soup: { name: 'Big Ladle', sub: 'Soup and curry', side: 's', x: -38.4, w: 6.8, menu: ['curry', 'tomsoup'], drink: ['tea', 'lemon'], ex: ['spoon', 'lime', 'napkins'], wait: [25, 60], col: '#a5651c', cook: 'soup' },
  icecream: { name: 'Tall Cone', sub: 'Closing soon', side: 's', x: -24.6, w: 5.6, menu: ['icecream'], drink: ['milk'], ex: ['spoon', 'napkins'], wait: [15, 40], col: '#d8b9ae', cook: 'ice' },
  taco: { name: 'Taco Moth', sub: 'Find the light', side: 's', x: -9, w: 8.2, menu: ['tacos', 'burrito'], drink: ['lemon', 'cola'], ex: ['salsa', 'lime', 'napkins'], wait: [25, 60], col: '#2a6a62', cook: 'truck' },
  grill: { name: 'Smoke Sparrow', sub: 'Charcoal skewers', side: 's', x: 4.6, w: 6.2, menu: ['skewers'], drink: ['cola', 'tea'], ex: ['chili', 'garlic', 'napkins'], wait: [35, 80], col: '#26201c', cook: 'coal' },
  cake: { name: 'Three Tier', sub: 'Cakes to order', side: 's', x: 19.4, w: 5.8, menu: ['cake'], drink: ['tea'], ex: ['candles', 'spoon'], wait: [15, 40], col: '#c98a8a', cook: 'cake' },
};
