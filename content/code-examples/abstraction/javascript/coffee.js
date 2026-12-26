const TANK = 3; // a full tank holds water for three cups

// @region contract
// CoffeeMachine: what anybody who uses a coffee machine has to know, and nothing more.
// JavaScript has no interfaces, so the contract is written in words:
//   water    how many cups the tank still holds, read-only
//   brew()   makes one cup, and says whether it could
//   fill()   fills the tank
// @end

// @region bean-machine
/** Grinds fresh beans for every cup. Its steps are public. */
export class BeanMachine {
  #water = TANK;

  get water() {
    return this.#water;
  }

  fill() {
    this.#water = TANK;
  }
  // @end

  // @region bean-brew
  brew() {
    this.grind();
    this.heat();
    return this.pump();
  }
  // @end

  // @region bean-steps
  grind() {
    // grinds beans into the filter
  }

  heat() {
    // heats the water
  }

  pump() {
    if (this.#water === 0) return false;
    this.#water -= 1; // one cup of water runs through the coffee
    return true;
  }
  // @end
}

// @region capsule-machine
/** Pierces a capsule for every cup. Its steps are private. */
export class CapsuleMachine {
  #water = TANK;

  get water() {
    return this.#water;
  }

  fill() {
    this.#water = TANK;
  }
  // @end

  // @region capsule-brew
  brew() {
    this.#pierce();
    this.#heat();
    return this.#pump();
  }
  // @end

  // @region capsule-steps
  #pierce() {
    // pierces the capsule
  }

  #heat() {
    // heats the water
  }

  #pump() {
    if (this.#water === 0) return false;
    this.#water -= 1; // one cup of water runs through the capsule
    return true;
  }
  // @end
}
