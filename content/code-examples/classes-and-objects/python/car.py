# @region class
class Car:
    # @end
    # @region shared
    MAX_SPEED = 60
    TANK_SIZE = 10
    # @end

    # @region constructor
    def __init__(self, color="red"):
        self.color = color
        self.engine_on = False
        self.speed = 0
        self.fuel = Car.TANK_SIZE
    # @end

    # @region start
    def start(self):
        if self.engine_on:
            return False
        self.engine_on = True
        return True
    # @end

    # @region switch-off
    def switch_off(self):
        if not self.engine_on or self.speed > 0:
            return False
        self.engine_on = False
        return True
    # @end

    # @region accelerate
    def accelerate(self):
        if not self.engine_on or self.fuel == 0:
            return False
        if self.speed >= Car.MAX_SPEED:
            return False
        self.speed += 10
        self.fuel -= 1
        return True
    # @end

    # @region brake
    def brake(self):
        if self.speed == 0:
            return False
        self.speed = max(0, self.speed - 10)
        return True
    # @end

    # @region repaint
    def repaint(self, color):
        if color == self.color:
            return False
        self.color = color
        return True
    # @end

    # @region refuel
    def refuel(self):
        if self.speed > 0 or self.fuel == Car.TANK_SIZE:
            return False
        self.fuel = Car.TANK_SIZE
        return True
    # @end
