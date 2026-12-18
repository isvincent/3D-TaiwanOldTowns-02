import ports from './ports.js';
import mines from './mines.js';
import valleys from './valleys.js';
import coasts from './coasts.js';
import rails from './rails.js';
import towns from './towns.js';
const all = { ...ports, ...mines, ...valleys, ...coasts, ...rails, ...towns };
export default { ...all, fallback: ports.anping };
