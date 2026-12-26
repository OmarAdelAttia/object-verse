package coffee;

// @region contract
/** What anybody who uses a coffee machine has to know, and nothing more. */
public interface CoffeeMachine {
    int getWater();

    boolean brew();

    void fill();
}
// @end
