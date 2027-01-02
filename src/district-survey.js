import { west } from "./survey-west.js";
import { south } from "./survey-south.js";
import { east } from "./survey-east.js";
import { central } from "./survey-central.js";
import { north } from "./survey-north.js";
import { park } from "./survey-park.js";

// Footprint ids are stable across refreshes of the bundled map extract.
export const survey = {...west, ...south, ...east, ...central, ...north, ...park};
