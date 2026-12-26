// @region snippet
class PrepaidMeter {
    private int credit;
    private int paid;
    private int used = 0;

    PrepaidMeter(int credit) {
        this.credit = credit;
        paid = credit;
    }

    int getCredit() {
        return credit;
    }

    int getPaid() {
        return paid;
    }

    int getUsed() {
        return used;
    }

    boolean topUp(int amount) {
        if (amount <= 0) return false;
        paid += amount;
        credit += amount;
        return true;
    }

    boolean use(int amount) {
        if (amount <= 0 || amount > credit) return false;
        used += amount;
        credit -= amount;
        return true;
    }
}

void main() {
    PrepaidMeter meter = new PrepaidMeter(20);

    IO.println(meter.use(25));
    IO.println(meter.topUp(10));
    IO.println(meter.use(25));
    IO.println(meter.getCredit() + " " + (meter.getPaid() - meter.getUsed()));
}
// @end
