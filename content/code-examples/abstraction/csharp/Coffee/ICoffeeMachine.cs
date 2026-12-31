namespace Coffee;

// @region contract
// What anybody who uses a coffee machine has to know, and nothing more.
public interface ICoffeeMachine
{
    int Water { get; }

    bool Brew();

    void Fill();
}
// @end
