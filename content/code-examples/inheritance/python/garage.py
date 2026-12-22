from vehicles import Car, Motorcycle, Truck

# @region snippet
car = Car()
motorcycle = Motorcycle()
truck = Truck()

for vehicle in (car, motorcycle, truck):
    vehicle.accelerate()
    print(vehicle.wheels, vehicle.speed, vehicle.honk())
# @end
