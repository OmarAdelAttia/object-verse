import { Sample, measure } from "./sample.ts";

// @region snippet
let today = new Sample();
let backup: Sample | null = today; // a second name for the same sample, not a second sample
today.add(12);
console.log(backup.readings);

today = new Sample(); // today leads to a new sample, and backup still leads to the first
console.log(today.readings, backup.readings);

backup = null; // nothing leads to the first sample any more
measure(today); // inside measure, the name sample leads to the same sample as today
console.log(today.readings);
// @end
