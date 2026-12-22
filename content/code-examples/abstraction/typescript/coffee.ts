const TANK = 3; // a full tank holds water for three cups

// @region contract
/** What anybody who uses a coffee machine has to know, and nothing more. */
export interface CoffeeMachine {
  readonly water: number;
  brew(): boolean;
  fill(): void;
}
// @end

// @region bean-machine
/** Grinds fresh beans for every cup. Its steps are public. */
export class BeanMachine implements CoffeeMachine {
  #water = TANK;

  get water(): number {
    return this.#water;
  }

  fill(): void {
    this.#water = TANK;
  }
  // @end

  // @region bean-brew
  brew(): boolean {
    this.grind();
    this.heat();
    return this.pump();
  }
  // @end

  // @region bean-steps
  grind(): void {
    // grinds beans into the filter
  }

  heat(): void {
    // heats the water
  }

  pump(): boolean {
    if (this.#water === 0) return false;
    this.#water -= 1; // one cup of water runs through the coffee
    return true;
  }
  // @end
}

// @region capsule-machine
/** Pierces a capsule for every cup. Its steps are private. */
export class CapsuleMachine implements CoffeeMachine {
  #water = TANK;

  get water(): number {
    return this.#water;
  }

  fill(): void {
    this.#water = TANK;
  }
  // @end

  // @region capsule-brew
  brew(): boolean {
    this.#pierce();
    this.#heat();
    return this.#pump();
  }
  // @end

  // @region capsule-steps
  #pierce(): void {
    // pierces the capsule
  }

  #heat(): void {
    // heats the water
  }

  #pump(): boolean {
    if (this.#water === 0) return false;
    this.#water -= 1; // one cup of water runs through the capsule
    return true;
  }
  // @end
}
