// @region snippet
const noTrips = [];

class Car {
  trips = noTrips; // one array, shared by every car

  driveTo(place) {
    this.trips.push(place);
  }
}

const carA = new Car();
const carB = new Car();
carA.driveTo("Cairo");
console.log(carB.trips);
// @end
