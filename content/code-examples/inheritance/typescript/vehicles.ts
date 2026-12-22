const TOP_SPEED = 60; // km/h: no vehicle of the lesson drives faster

// @region vehicle
/** What every vehicle of the family has and does. */
export class Vehicle {
  readonly #wheels: number;
  #speed: number;

  constructor(wheels: number) {
    this.#wheels = wheels;
    this.#speed = 0;
  }

  get wheels(): number {
    return this.#wheels;
  }

  get speed(): number {
    return this.#speed;
  }
  // @end

  // @region vehicle-speed
  accelerate(): void {
    this.speedUp(10);
  }

  brake(): void {
    this.#speed = 0;
  }

  /** For the subclasses too: faster by some km/h, but never above the top speed. */
  protected speedUp(by: number): void {
    this.#speed = Math.min(this.#speed + by, TOP_SPEED);
  }
  // @end

  // @region vehicle-honk
  honk(): string {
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
  override accelerate(): void {
    this.speedUp(20); // replaces accelerate of Vehicle
  }
  // @end
}

// @region truck
/** A truck is a vehicle with six wheels and a cargo bed. */
export class Truck extends Vehicle {
  static readonly CAPACITY = 3; // crates
  #cargo: number;

  constructor() {
    super(6);
    this.#cargo = 0;
  }

  get cargo(): number {
    return this.#cargo;
  }
  // @end

  // @region truck-honk
  override honk(): string {
    return super.honk() + " toot"; // the horn of every vehicle, then an air horn
  }
  // @end

  // @region truck-load
  load(): boolean {
    if (this.#cargo === Truck.CAPACITY) return false;
    this.#cargo += 1;
    return true;
  }
  // @end
}
