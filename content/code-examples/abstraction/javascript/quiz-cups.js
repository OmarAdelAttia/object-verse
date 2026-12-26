import { BeanMachine, CapsuleMachine } from "./coffee.js";

// @region snippet
function cups(machine, presses) {
  let made = 0;
  for (let press = 0; press < presses; press += 1) {
    if (machine.brew()) made += 1;
  }
  return made;
}

console.log(cups(new BeanMachine(), 2), cups(new CapsuleMachine(), 5));
// @end
