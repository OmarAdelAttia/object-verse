import { Sample } from "./sample.js";

// @region snippet
const today = new Sample();
today.add(12);
const backup = new Sample(today.readings); // a new sample, with a list of its own
today.add(15);
console.log(backup.readings);
console.log(backup === today);
// @end
