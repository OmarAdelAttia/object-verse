from vehicles import Car


# @region snippet
class SportsCar(Car):
    def accelerate(self) -> None:
        super().accelerate()
        super().accelerate()


sports_car = SportsCar()
sports_car.accelerate()
print(sports_car.wheels, sports_car.speed)
# @end
