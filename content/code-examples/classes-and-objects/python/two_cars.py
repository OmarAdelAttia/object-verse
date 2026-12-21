from car import Car

# @region snippet
car_a = Car("red")
car_b = Car("red")

car_a.start()
car_a.accelerate()

print(car_a.speed)
print(car_b.speed)
print(car_a is car_b)
# @end
