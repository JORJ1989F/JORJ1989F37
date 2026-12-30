// SimPack - Street Sweeper: the ten places you can work. Produced by Jack Orville Rose Jr
import { DOWNTOWN } from './layout.js';
export async function loadTown(id) { const D = (await import('./downtown.js')).default; D.plan = DOWNTOWN; return D; }
