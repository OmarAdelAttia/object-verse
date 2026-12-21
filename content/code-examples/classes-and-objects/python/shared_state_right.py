# @region snippet
class Car:
    def __init__(self):
        self.trips = []  # a new list per car

    def drive_to(self, place):
        self.trips.append(place)


car_a = Car()
car_b = Car()
car_a.drive_to("Cairo")
print(car_b.trips)
# @end
