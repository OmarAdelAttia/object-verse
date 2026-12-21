from car import Car

# @region snippet
car_a = Car("red")
same_car = car_a

same_car.repaint("blue")

print(car_a.color)
# @end
