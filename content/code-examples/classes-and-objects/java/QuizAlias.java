import cars.Car;

// @region snippet
void main() {
    Car carA = new Car("red");
    Car sameCar = carA;

    sameCar.repaint("blue");

    IO.println(carA.color);
}
// @end
