import { CapsuleMachine } from "./coffee.js";

// @region snippet
const capsules = new CapsuleMachine();

try {
  capsules.grind(); // CapsuleMachine has no method grind
} catch (error) {
  if (error instanceof TypeError) console.log("TypeError");
}

console.log(capsules.water);
// @end
