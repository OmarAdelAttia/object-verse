import { BeanMachine, CapsuleMachine } from "./coffee.js";

// @region snippet
/** Uses only the contract, so it works with every coffee machine. */
function serve(machine) {
  if (machine.water === 0) machine.fill();
  return machine.brew();
}

const beans = new BeanMachine();
const capsules = new CapsuleMachine();
for (let cup = 0; cup < 3; cup += 1) beans.brew();

console.log(beans.brew(), beans.water);
console.log(serve(beans), beans.water);
console.log(serve(capsules), capsules.water);
// @end
