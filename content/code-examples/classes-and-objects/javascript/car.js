// @region class
export class Car {
  // @end
  // @region shared
  static maxSpeed = 60;
  static tankSize = 10;
  // @end

  // @region constructor
  color;
  engineOn = false;
  speed = 0;
  fuel = Car.tankSize;

  constructor(color = "red") {
    this.color = color;
  }
  // @end

  // @region start
  start() {
    if (this.engineOn) return false;
    this.engineOn = true;
    return true;
  }
  // @end

  // @region switch-off
  switchOff() {
    if (!this.engineOn || this.speed > 0) return false;
    this.engineOn = false;
    return true;
  }
  // @end

  // @region accelerate
  accelerate() {
    if (!this.engineOn || this.fuel === 0) return false;
    if (this.speed >= Car.maxSpeed) return false;
    this.speed += 10;
    this.fuel -= 1;
    return true;
  }
  // @end

  // @region brake
  brake() {
    if (this.speed === 0) return false;
    this.speed = Math.max(0, this.speed - 10);
    return true;
  }
  // @end

  // @region repaint
  repaint(color) {
    if (color === this.color) return false;
    this.color = color;
    return true;
  }
  // @end

  // @region refuel
  refuel() {
    if (this.speed > 0 || this.fuel === Car.tankSize) return false;
    this.fuel = Car.tankSize;
    return true;
  }
  // @end
}
