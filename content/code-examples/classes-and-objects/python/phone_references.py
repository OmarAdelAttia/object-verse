# @region snippet
class Phone:
    def __init__(self):
        self.ringing = False

    def ring(self):
        self.ringing = True


phone_a = Phone()
phone_b = Phone()
work_phone = phone_a  # a second name, not a second phone

work_phone.ring()

print(phone_a.ringing)
print(phone_b.ringing)
print(work_phone is phone_a)
# @end
