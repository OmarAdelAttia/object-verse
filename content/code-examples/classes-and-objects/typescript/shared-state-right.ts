// @region snippet
class Car {
  trips: string[] = []; // a new array for each car

  driveTo(place: string): void {
    this.trips.push(place);
  }
}

const carA = new Car();
const carB = new Car();
carA.driveTo("Cairo");
console.log(carB.trips);
// @end
