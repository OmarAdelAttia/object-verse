// @region snippet
class Phone {
    boolean ringing = false;

    void ring() {
        ringing = true;
    }
}

void main() {
    Phone phoneA = new Phone();
    Phone phoneB = new Phone();
    Phone workPhone = phoneA; // a second name, not a second phone

    workPhone.ring();

    IO.println(phoneA.ringing);
    IO.println(phoneB.ringing);
    IO.println(workPhone == phoneA);
}
// @end
