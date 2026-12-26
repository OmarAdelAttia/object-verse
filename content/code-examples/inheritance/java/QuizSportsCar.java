import vehicles.Car;

// @region snippet
class SportsCar extends Car {
    @Override
    public void accelerate() {
        super.accelerate();
        super.accelerate();
    }
}

void main() {
    SportsCar sportsCar = new SportsCar();
    sportsCar.accelerate();
    IO.println(sportsCar.getWheels() + " " + sportsCar.getSpeed());
}
// @end
