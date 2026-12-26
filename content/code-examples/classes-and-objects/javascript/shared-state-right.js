// @region snippet
class Car {
  trips = []; // a new array for each car

  driveTo(place) {
    this.trips.push(place);
  }
}

const carA = new Car();
const carB = new Car();
carA.driveTo("Cairo");
console.log(carB.trips);
// @end
