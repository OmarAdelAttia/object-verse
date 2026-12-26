import { Sample } from "./sample.js";

// @region snippet
const today = new Sample();
today.add(12);
const backup = today; // meant as a backup, but it is only a second name
today.add(15);
console.log(backup.readings);
console.log(backup === today);
// @end
