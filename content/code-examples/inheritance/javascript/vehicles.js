const TOP_SPEED = 60; // km/h: no vehicle of the lesson drives faster

// @region vehicle
/** What every vehicle of the family has and does. */
export class Vehicle {
  #wheels;
  #speed;

  constructor(wheels) {
    this.#wheels = wheels;
    this.#speed = 0;
  }

  get wheels() {
    return this.#wheels;
  }

  get speed() {
    return this.#speed;
  }
  // @end

  // @region vehicle-speed
  accelerate() {
    this._speedUp(10);
  }

  brake() {
    this.#speed = 0;
  }

  /** For the subclasses too: faster by some km/h, but never above the top speed. */
  _speedUp(by) {
    this.#speed = Math.min(this.#speed + by, TOP_SPEED);
  }
  // @end

  // @region vehicle-honk
  honk() {
    return "beep";
  }
  // @end
}

// @region car
/** A car is a vehicle with four wheels. It writes no method of its own. */
export class Car extends Vehicle {
  constructor() {
    super(4);
  }
}
// @end

// @region motorcycle
/** A motorcycle is a vehicle with two wheels that gains speed faster. */
export class Motorcycle extends Vehicle {
  constructor() {
    super(2);
  }
  // @end

  // @region motorcycle-accelerate
  accelerate() {
    this._speedUp(20); // replaces accelerate of Vehicle
  }
  // @end
}

// @region truck
/** A truck is a vehicle with six wheels and a cargo bed. */
export class Truck extends Vehicle {
  static CAPACITY = 3; // crates
  #cargo;

  constructor() {
    super(6);
    this.#cargo = 0;
  }

  get cargo() {
    return this.#cargo;
  }
  // @end

  // @region truck-honk
  honk() {
    return super.honk() + " toot"; // the horn of every vehicle, then an air horn
  }
  // @end

  // @region truck-load
  load() {
    if (this.#cargo === Truck.CAPACITY) return false;
    this.#cargo += 1;
    return true;
  }
  // @end
}
