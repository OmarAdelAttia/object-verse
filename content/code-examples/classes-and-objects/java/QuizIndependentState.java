import cars.Car;

// @region snippet
void main() {
    Car carA = new Car("red");
    Car carB = new Car("red");

    carA.start();
    carA.accelerate();
    carA.accelerate();

    IO.println(carB.speed);
}
// @end
