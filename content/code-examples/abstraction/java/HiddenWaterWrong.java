// @region snippet
/** Hides its water, and says nothing when it cannot brew. */
class QuietMachine {
    private int water = 1;

    void brew() {
        if (water > 0) water -= 1;
    }
}

void main() {
    QuietMachine machine = new QuietMachine();

    machine.brew();
    IO.println("brewed?"); // brew answers nothing, and the water is hidden
    machine.brew();
    IO.println("brewed?");
}
// @end
