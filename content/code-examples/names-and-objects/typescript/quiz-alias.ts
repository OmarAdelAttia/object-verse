import { Sample } from "./sample.ts";

// @region snippet
const first = new Sample();
const second = first;
second.add(4);
console.log(first.readings);
// @end
