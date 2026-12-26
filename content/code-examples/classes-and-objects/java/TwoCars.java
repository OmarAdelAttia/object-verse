import cars.Car;

// @region snippet
void main() {
    Car carA = new Car("red");
    Car carB = new Car("red");

    carA.start();
    carA.accelerate();

    IO.println(carA.speed);
    IO.println(carB.speed);
    IO.println(carA == carB);
}
// @end
