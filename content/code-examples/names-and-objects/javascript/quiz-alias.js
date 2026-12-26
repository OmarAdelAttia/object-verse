import { Sample } from "./sample.js";

// @region snippet
const first = new Sample();
const second = first;
second.add(4);
console.log(first.readings);
// @end
