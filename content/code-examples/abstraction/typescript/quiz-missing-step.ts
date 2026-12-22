import { CapsuleMachine } from "./coffee.ts";

// @region snippet
const capsules = new CapsuleMachine();

try {
  // @ts-expect-error CapsuleMachine has no method grind
  capsules.grind();
} catch (error) {
  if (error instanceof TypeError) console.log("TypeError");
}

console.log(capsules.water);
// @end
