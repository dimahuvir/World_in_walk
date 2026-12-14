import { registerPlugin } from '@capacitor/core';
export const WorldStepCounter = registerPlugin('WorldStepCounter', { web: () => import('./web.js').then((m) => new m.WorldStepCounterWeb()) });
